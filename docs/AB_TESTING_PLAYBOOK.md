# Pruebas A/B en ProgramBI

## Hoy

El motor está instalado en la rama `feat/motor-ab-20dic`. Sin configuración, **0% recibe B**. Todos ven A y las páginas mantienen su caché. B todavía muestra A. Espera a tener el nuevo diseño antes de abrir tráfico.

| Variable de servidor en Vercel | Valor |
| --- | --- |
| `AB_REDESIGN_2026_PERCENT` | Entero de 0 a 100. Ausente, vacío o inválido equivale a 0. |
| `AB_PREVIEW_SECRET` | Secreto opcional. Sin definir, cualquiera con el enlace puede probar. Configúralo antes de compartir el sitio con B. |

Cada cambio en Vercel requiere **un nuevo deploy**. El navegador no recibe estas variables. El interruptor `enabled: false` del registro deshabilita también el preview.

## Revisión en el celular

1. Después del deploy abre `https://www.programbi.com/?ab_preview=redesign_2026:B`. Si configuraste el secreto añade `&ab_key=...` con su valor codificado para URL. No compartas ese enlace ni lo pegues en tickets. La primera petición puede quedar en logs.
2. Debe quedar la URL limpia y la píldora **Preview Variante B · Salir**. Revisa la home, `/cursos/power-bi`, una guía, `/mx`, `/datos/codigo` y `/herramientas`. Cambia B por A para comparar.
3. Pulsa **Salir** o abre `/?ab_preview=reset`. La vista dura un día y conserva tu asignación real. La salida admite la cookie firmada vigente sin volver a exponer la clave. El checkout nunca muestra la píldora.
4. La vista previa excluye la medición A/B y la atribución en Supabase. **Los formularios y los pagos siguen siendo reales**. Usa el entorno de pruebas para enviarlos.

En local usa `npm run dev -- -H localhost` y el mismo parámetro sobre `http://localhost:3000/`. Para probar la compilación usa `npm run build` y `npm run start -- -H localhost`. Usa los scripts de npm, pues `predev` y `prebuild` generan los adaptadores de rutas. Con Next 16.2.10, iniciar el servidor con `-H 127.0.0.1` puede hacer que Next trate la reescritura a localhost como externa y devuelva 404. Usa el nombre localhost tanto en el comando como en el navegador.

## Antes del primer reparto

- Con aprobación de Manu, abre el editor SQL de Supabase, revisa y ejecuta `supabase/migrations/20261220000000_ab_variant.sql` en el proyecto elegido. No se aplica automáticamente. Comprueba que esta consulta devuelve cuatro columnas por tabla y que existe `public.ab_exposures` con RLS activado.

```sql
select table_name, column_name from information_schema.columns
where table_schema = 'public' and table_name in ('course_leads','leads_magnet','payments')
  and column_name in ('ab_experiment','ab_variant','device_type','ab_visitor_id')
order by 1, 2;

select relrowsecurity from pg_class where oid = 'public.ab_exposures'::regclass;
```

- En GA4 entra en **Administrar → Definiciones personalizadas → Crear dimensión personalizada**. Usa el nombre «AB redesign 2026», ámbito Usuario y propiedad `ab_redesign_2026`. Crea también dimensiones de evento para `ab_experiment` y `ab_variant`. En Exploraciones filtra `ab_exposure` por `experiment_id=redesign_2026` y separa por dispositivo. La medición usa el gtag actual, solo en www.programbi.com y sin tráfico interno.
- Define antes de empezar la conversión principal, el período y la caída que aceptarías. Revisa en Vercel que no aparezcan fallos de exposición. Si todavía faltan columnas, los leads y pagos se guardan sin atribución. Los datos perdidos no se recuperan automáticamente.

## Subir, detener y cerrar

| B | Qué hacer |
| --- | --- |
| 0% | Revisar el diseño por preview. |
| 20% | Días 1 a 4. Vigilar errores, formularios, WhatsApp y pagos. |
| 50% | Mantener al menos 14 días y semanas completas, incluidos fines de semana. |
| 100% | Solo si B gana o se ha confirmado un empate dentro del margen acordado. Se fuerza y guarda B. |

Entre 1% y 99% el porcentaje afecta a **visitantes nuevos**. Los demás conservan la cookie por 30 días. El reparto acumulado puede tardar en acercarse al 50%.

**Para detenerlo**, cambia `AB_REDESIGN_2026_PERCENT` a `0` y vuelve a desplegar. Desde que el deploy esté activo, la siguiente petición pública vuelve a A incluso con cookie B. Las pestañas ya abiertas necesitan recargar. El preview sigue disponible. Al cerrar fija 0 o 100, integra el ganador en las páginas originales y elimina los switches y el código perdedor. Usa un ID nuevo en el siguiente experimento.

En cada etapa compara móvil y escritorio por separado. Mira expuestos, tasas de `generate_lead`, `click_whatsapp`, `begin_checkout` y `purchase`, engagement y rebote. Revisa LCP, CLS e INP en Search Console o Speed Insights, errores en Vercel e indexación en Search Console. Mantén idénticos title, h1, texto indexable, URLs, canonical, hreflang y datos estructurados.

## Leer resultados

Desde la raíz, con Node 24 y tu archivo local de credenciales de servidor, ejecuta una de estas consultas de solo lectura tras aplicar el SQL. Usa `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SECRET_KEY` o `SUPABASE_SERVICE_ROLE_KEY`. Nunca publiques las claves.

```sh
node --env-file=.env.local scripts/ab-report.ts redesign_2026
node --env-file=.env.local scripts/ab-report.ts redesign_2026 2027-01-01 2027-01-22
```

- Intervalo UTC desde la fecha inicial incluida hasta la final excluida. Por defecto abarca desde la primera exposición hasta ahora. Finaliza el período antes de fijar 100%.
- La fuente única del denominador es `ab_exposures`. GA4 emite una exposición por sesión de pestaña y experimento. El servidor conserva la primera por navegador y experimento. El identificador aleatorio `pbi_ab_visitor` permite unirla con `ab_visitor_id` sin usar correo ni teléfono.
- Las filas muestran leads por tabla, total y órdenes pagadas según su fecha de creación y dispositivo. Para las tasas se cuenta una vez al visitante expuesto dentro del intervalo que luego dejó algún lead o realizó alguna compra pagada de la misma variante dentro de ese intervalo. Se agrupa por dispositivo de primera exposición. Las filas sin dispositivo solo suman en el total de operaciones. Borrar cookies o cambiar de navegador puede contar a una persona dos veces.
- `lift_pct` es el cambio relativo de B frente a A. `IC95_pp` indica el intervalo del 95% de la diferencia B menos A en puntos porcentuales. El test z bilateral da el valor p. Un p alto por sí solo no demuestra empate. **No decidas si aparece «muestra insuficiente»** (menos de 14 días o menos de 100 visitantes convertidos en alguna variante para esa métrica). Un valor nulo indica que faltan datos o que el cálculo no está definido.

## Integración técnica

- `proxy.ts` llama al motor al finalizar. Al 0% o para bots se mantiene el árbol original sin leer headers en sus vistas. En preview o con tráfico activo reescribe internamente a `/pbi-render/[abSet]/…` sin cambiar la URL. Acceder directamente devuelve 404. `scripts/ab-routes.mjs` genera adaptadores ignorados por Git que importan las páginas, layouts y metadata originales y fuerzan SSR dinámico. Separa el segmento de navegación por asignación y envía `private, no-store` para HTML y RSC. No depende de Vary. Esto aumenta trabajo del servidor durante el reparto y añade entradas al build. Reinicia el dev server al agregar rutas.
- Añade experimentos en `lib/ab/experiments.ts` con ID, cookie, header y propiedad GA4 únicos (máximo 24 caracteres para la propiedad). Las rutas se evalúan sin el país, por segmentos. Cada experimento tiene asignación y exposición propias. Si coinciden, las conversiones con un solo campo se atribuyen al primero aplicable del registro en GA4 y al primero activo con asignación válida en API. Evita solapar embudos. En preview se aísla el experimento seleccionado.
- Las cookies de asignación y `pbi_device` duran 30 días. Menos de 768 px es mobile y el resto desktop. `pbi_ab_preview` y la prueba firmada opcional `pbi_ab_preview_proof` son HttpOnly de un día. El UUID de visitante es HttpOnly de 30 días. Todas usan Path=/, SameSite=Lax y Secure en producción. Las API ignoran headers del navegador, fuerzan B al 100% y no atribuyen al 0%, en preview ni para bots. La compra queda asociada al crear la orden.
- Los agentes vacíos y estos patrones sin distinguir mayúsculas se quedan en A sin cookies del motor. Googlebot, Google-InspectionTool, Storebot-Google, AdsBot-Google, Mediapartners-Google, Bingbot, BingPreview, DuckDuckBot, DuckAssistBot, Applebot, YandexBot, Baiduspider, Slurp, OAI-SearchBot, ChatGPT-User, GPTBot, PerplexityBot, Perplexity-User, ClaudeBot, Claude-SearchBot, Claude-User, anthropic-ai, facebookexternalhit, meta-externalagent, Twitterbot, LinkedInBot, WhatsApp, TelegramBot, Slackbot, Discordbot, Pinterestbot, redditbot, crawler, spider, preview y bot al final de palabra salvo CUBOT.

### Dónde conectar el diseño

Edita el mapa `designs` de `components/ab/Slots.tsx`. Usa un componente de servidor que importe cada V2 dentro de la rama B. Los componentes `components/ab/ExperimentSwitch.tsx` y `components/ab/ExperimentSwitchClient.tsx` aceptan `experiment`, `a` y `b` opcional. Sin B devuelven A sin añadir HTML. Mantén el switch de servidor dentro del árbol dinámico.

| Slot | Archivos originales que envuelve |
| --- | --- |
| home · HomeV2 | `app/(marketing)/page.tsx` y `app/(pais)/[pais]/page.tsx` |
| course · CoursePageV2 | `app/(marketing)/cursos/[slug]/page.tsx` y `app/(pais)/[pais]/cursos/[slug]/page.tsx` |
| guide · GuideLayoutV2 | `app/(marketing)/guias/[slug]/page.tsx`, `app/(marketing)/guias/mejores-cursos-power-bi-chile-2026/page.tsx` y `app/(pais)/[pais]/guias/[slug]/page.tsx` |
| mobileNav · MobileBottomNavV2 | `app/(marketing)/layout.tsx`, `app/(pais)/[pais]/layout.tsx` y `app/(datos-publicos)/layout.tsx` |

El CTA de conversión tiene prioridad. Oculta el menú, intégralo en la barra o apila el CTA encima. Respeta `GuiaStickyCta`, `GuiaPasoAPasoStickyWa`, Temario y precios, WhatsApp y chat flotante. Usa una sola variable `--pbi-bottom-offset` con `env(safe-area-inset-bottom)`. Reserva el padding inferior en SSR para evitar CLS. Solo móvil, con teclado, `nav` con `aria-label`, `aria-current="page"` y `prefers-reduced-motion`.

Pruebas del motor con `node tests/ab/run-tests.mjs` (node:test y jiti).
