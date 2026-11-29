# Reporte: CTR, CTAs internos y tracking GA4 (`feat/ctr-ctas-ga4`)

Base de referencia: `origin/main` (`f4adb5b`).  
Rama de revisión: `feat/ctr-ctas-ga4` (sin merge a `main`, sin push ni deploy).

---

## 1. Títulos y meta descriptions modificados (Entregable A)

| URL | Title anterior | Title nuevo | Notas (H1 / Meta) |
| --- | --- | --- | --- |
| `/guias/notebooklm-que-es-y-como-usarlo` | `NotebookLM (Gemini Notebook): qué es y cómo usarlo` (50) | `Qué es NotebookLM y cómo usarlo (gratis, 2026)` (46) | H1 → `Qué es NotebookLM y cómo usarlo con tus PDF y Docs` (50). Meta → `Qué es NotebookLM (ahora Gemini Notebook), si es gratis, cómo entrar y cómo usarlo con tus PDF o Docs, con citas y audio. Guía actualizada 2026.` (144). |
| `/datos/desempleo` | `Desempleo en Chile: tasa actual de 10,0 % y por región (INE)` (60) | `Tasa de desempleo en Chile: 10,0 % (ago–oct 2026)` (49) | Dinámico desde `metaObservatorio` (`lib/datos/seo.ts`). H1 actualizado a `Tasa de desempleo en Chile: 10,0 % (ago–oct 2026)`. Meta dinámica → `Tasa de desempleo en Chile: 10,0 % en ago–oct 2026, según el INE (1.036.291 personas desocupadas). Compara las 16 regiones y descarga la serie oficial.` (151). |
| `/datos/carreras/mas-empleabilidad` | `Carreras con más empleabilidad en Chile (≥ 100 titulados)` (57) | `Carreras con mayor empleabilidad en Chile 2026` (46) | Usa `ANO_EDICION_CARRERAS` (`2026`). H1 mantenido. Meta → `Ranking de carreras con mayor empleabilidad al 1.er año en Chile, con al menos 100 titulados (mifuturo.cl, SIES 2025-2026). Compara sueldos y aranceles.` (152). |
| `/datos/carreras/tecnico-en-enfermeria` | `¿Cuánto gana un TENS en Chile? Sueldo técnico en enfermería` (59) | `Sueldo técnico en enfermería (TENS) en Chile 2026` (49) | Usa `ANO_EDICION_CARRERAS`. H1 alineado en `lib/datos/carreras-profesion.ts` (`Sueldo técnico en enfermería (TENS) en Chile 2026` + subtítulo `¿Cuánto gana un TENS en Chile?`). Meta actual mantenida (153). |
| `/datos/carreras/medicina` | `¿Cuánto gana un médico en Chile? Sueldo 2026` (44) | `¿Cuánto gana un médico en Chile? $2,8 millones` (46) | Calculado dinámicamente con `millonesCorto` del ingreso bruto 1.er año (`u`, `$2.758.297` → `$2,8 millones`). Meta actual mantenida (150). |
| `/datos/carreras/terapia-ocupacional` | `¿Cuánto gana un terapeuta ocupacional en Chile? Sueldo 2026` (59) | `¿Cuánto gana un terapeuta ocupacional? Chile 2026` (49) | Usa `ANO_EDICION_CARRERAS`. Meta actual mantenida (155). |
| `/co/datos/inflacion` | `Inflación y calculadora de IPC Colombia 2026 (DANE)` (51) | `Inflación en Colombia octubre 2026: 6,30 % (DANE)` (49) | Dinámico desde `getInflacionCo().meta` (`periodo_actual: "2026-10"`, `var_12m_actual_pct: 6.3`). Meta dinámica → `Inflación en Colombia: 6,30 % en octubre de 2026 y calculadora de IPC DANE (base dic-2018=100). Ajusta salarios y montos en pesos colombianos.` (142). |

Resto de fichas de la tabla (`ingenieria-civil-en-minas`, `medicina-veterinaria`, `kinesiologia`, `ingenieria-civil-en-computacion-e-informatica`, `tecnologia-medica`, `psicologia`), `/datos/inflacion` (Chile) y `/datos/carreras` hub mantienen su `title` y `meta` actuales.

---

## 2. CTAs e interlinking interno (Entregable B)

- **Observatorio de desempleo Chile (`components/datos/Observatorio.tsx`)**: montado `<CtaDatos pagina={rutaTerritorio(slug)} />` tanto en `/datos/desempleo` como en las vistas regionales `/datos/desempleo/[region]`, sin duplicar CTAs en presets, fichas de carrera ni `/datos/inflacion`.
- **Inflación Colombia (`components/datos-co/pages/InflacionCoPage.tsx`)**: reemplazada la tarjeta artesanal con `WhatsAppCta` suelto por `<CtaDatosCo pagina="/co/datos/inflacion" ctaPosition="inflacion_co_cta" ... />` (muestra los cursos base en Colombia y un único botón de WhatsApp).
- **Origen real en WhatsApp de guías (`GuiaCTA.tsx`, `GuiaStickyCta.tsx`, `CursoShowcaseGuia.tsx`, `GuiaCursoLateral.tsx`, `Bloque30Segundos.tsx`)**: corregido `page={rutaCurso}` → `page={rutaGuia}` para que el mensaje prefijado y `click_whatsapp` reporten la URL de la guía de origen. Se mantiene «Temario y precios» / «Desbloquear temario y precios» sin usar «brochure» ni mostrar precios antes del lead/WhatsApp.

---

## 3. Tracking GA4 (Entregable C)

- **Bloqueo estricto fuera de producción (`lib/analytics/marketing.ts`, `components/shared/MarketingAnalytics.tsx`, `components/datos/EmbedAnalytics.tsx`)**:
  - Exportado `isProductionAnalyticsHost()` (`hostname === "www.programbi.com"`).
  - En `localhost`, `127.0.0.1`, `*.vercel.app` y cualquier otro host distinto de `www.programbi.com`, no se renderizan los `<Script>` de `gtag.js` ni Clarity, y `initGa4`, `ensureGa4`, `sendGenerateLeadBeacon`, `trackGenerateLead` y `trackEvent` retornan sin emitir hits.
  - `analyticsDebugEnabled()` solo activa `_dbg=1` / `debug_mode: true` en `www.programbi.com` cuando hay flag explícita (`?debug_mode`, `?pb_debug` o `?pb_ga_debug`).
- **`generate_lead`**: añade parámetros obligatorios `form_id` y `course` (cuando aplica) tanto en el beacon `/g/collect` (`ep.form_id`, `ep.course`, `ep.page_type`) como en el fallback `gtag`, manteniendo `form_name`, `course_slug`, `country`, `page_path`, dedupe y renombrado de parámetros reservados (`lead_*`). Un `undefined` opcional no bloquea el hit.
- **`click_whatsapp`**: incluye `page_type: ctx.page_type` de forma explícita en `trackWhatsAppClick`.

---

## 4. Pasos manuales para Manu en GA4 (no se hacen en código)

Propiedad ProgramBI (`properties/553939821`, `G-CSV91QJMMJ`), tras el deploy a producción:

1. **Evento clave**: confirmar que `generate_lead` sigue marcado como evento clave (no crear un segundo evento clave paralelo).
2. **Tráfico interno / localhost**: crear o revisar filtro de tráfico interno / regla de hostname para excluir `localhost`, `127.0.0.1` y `*.vercel.app`.
3. **Referidos no deseados**: revisar y añadir si aparecen `localhost`, previews de Vercel y fuentes internas fantasma (`course_detail_card`, residual de `empresas_contact`). No excluir `reporteagricola.cl`.
4. **Canales raros a vigilar**: revisar sesiones `fb / paid`, `ig / paid` y `(not set)` con 0 % engagement antes de reclasificar.
5. **Exploración útil**: crear exploración de `click_whatsapp` y `generate_lead` partida por `page_type` y `page_path`.
