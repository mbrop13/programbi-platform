# Reporte de implementación: Funcionalidad «Regalos» (`feat/regalos`)

Implementado sobre worktree aislado `C:\dev\programbi-regalos` en la rama `feat/regalos` creada desde `origin/main` (`b634b92`). **No se realizó merge, push ni deploy.**

---

## 1. Qué se hizo (por sección)

### A) «Comprar como regalo»
- Se agregó el botón/enlace **«Comprar como regalo»** en la tarjeta lateral de las fichas de curso (visible antes y después del gate de precio, y para usuarios con sesión iniciada) en `app/(marketing)/cursos/[slug]/CourseDetailClient.tsx` (que también sirve a las fichas por país `app/(pais)/[pais]/cursos/[slug]/page.tsx`).
- Se creó la ruta `app/(marketing)/regalo/comprar/page.tsx` (`noindex, nofollow`) y el componente `components/regalos/GiftCheckoutClient.tsx`:
  - Respeta el **gate de precio**: sin sesión ni desbloqueo previo, solicita nombre y correo de quien regala y los registra como lead en `POST /api/leads/create` (`leadType: "regalo"`), disparando `generate_lead` y `gift_lead` antes de mostrar montos.
  - Con sesión o precio desbloqueado, muestra de inmediato el precio, descuento de campaña Navidad (si aplica), `textoCuotas` desde `config/cuotas.ts` y enlace a `/clase-gratis`.
  - Formulario completo con curso/nivel fijo, nombre y correo del destinatario (con repetición de correo), aviso de autorregalo, mensaje personal sanitizado (máx. 300 caracteres con contador), y selector de entrega en hora de Chile (`Ahora`, `24 dic 20:00` / `25 dic 09:00` solo si no pasaron, o fecha/hora personalizada dentro de los próximos 12 meses).
  - El total se calcula exclusivamente en el servidor (`app/api/mp/create/route.ts`).

### B) Pago y creación del regalo
- `app/api/mp/create/route.ts`: soporta `body.gift` (modo regalo) con rate limit por IP, antibot, Zod (`createGiftSchema`), usuario autenticado o invitado vía `resolveOrCreateGuestUser(..., { whatsappOptional: true })`, cálculo de precio en servidor (`calcularPrecioRegalo` + lógica vigente de overrides/promociones/país) y creación del registro `pendiente_pago` en `course_gifts`.
- `app/api/mercadopago/webhook/route.ts` y `app/api/mp/return/route.ts`:
  - Actualización condicional atómica en `payments` (`.neq("status", "paid")`) para garantizar idempotencia entre webhook y retorno.
  - En compras de regalo **no** se inscribe al comprador: se llama `finalizeGiftPayment()` (`lib/regalos/service.ts`), que marca el regalo como `pagado`, genera token criptográfico de 192 bits (`generateGiftToken` en `lib/regalos/crypto.ts`), guarda su hash SHA-256 (`token_hash`) y copia cifrada AES-256-GCM (`token_ciphertext`), fija `expires_at = paid_at + 12 meses`, emite el cupón personal del 10 % para quien regala (`gift_buyer_coupons`), envía el correo de confirmación al comprador y, si la entrega es inmediata (o la fecha elegida ya pasó al momento del pago), entrega de inmediato al destinatario.
  - Si Mercado Pago reporta `refunded` o `charged_back` sobre un regalo, `handleGiftRefundOrChargeback()` lo pasa a `anulado` y desactiva el cupón no usado (o lo marca para revisión manual en admin si ya estaba activado, sin borrar la inscripción).
- Confirmación para quien regala: `app/(marketing)/regalo/confirmacion/page.tsx` y `components/regalos/GiftConfirmationClient.tsx` (`noindex, nofollow`), con enlace único para copiar, botón de WhatsApp prellenado, descarga del certificado PDF, fecha programada, aviso de verificación por correo, cupón del 10 % y corrección inline de correo antes de abrir.
- Certificado PDF y QR: `lib/regalos/qr.ts` (generador QR ISO/IEC 18004 puro en TypeScript, sin dependencias externas) y `lib/regalos/certificate-pdf.ts` (PDF A4 horizontal vectorial con `jspdf`, marca ProgramBI, destinatario, comprador, curso, mensaje sanitizado, QR hacia la URL del regalo, vigencia 12 meses, instrucciones y sin precio impreso), servido por `app/api/regalos/certificado/route.ts` con enlace firmado HMAC.
- Cron programado: `app/api/cron/regalos/route.ts` (protegido con `CRON_SECRET`) + `lib/regalos/cron.ts` + entrada en `vercel.json` (`*/15 * * * *`). Procesa entregas programadas vencidas, recordatorios a los 14 días, avisos 30 días antes del vencimiento y expiración a los 12 meses, usando locks condicionales por fila.
- Correos HTML responsive + texto plano en `lib/regalos/emails.ts` usando `sendTransactionalEmail` exportado desde `lib/email/mailersend.ts`.

### C) Página de apertura `/regalo/[token]`
- `app/(marketing)/regalo/[token]/page.tsx` + `components/regalos/GiftOpenClient.tsx`:
  - `noindex, nofollow` (metadata + `X-Robots-Tag`) y `Referrer-Policy: no-referrer` vía `proxy.ts`.
  - Estado inicial cerrado: caja de regalo (`GiftBoxIllustration`), «Tienes un regalo» y campo de correo. No se envía ningún dato del regalo al cliente antes de verificar.
  - `app/api/regalos/verify/route.ts`: rate limit (5 fallidos/15 min por `token_hash` y 20/hora por IP), búsqueda por hash, comparación estricta `trim().toLowerCase()` (sin aceptar `+alias` ni puntos), log enmascarado de intentos fallidos, cookie httpOnly firmada `pb_gift_verified`, marcado `abierto` + aviso único al comprador.
  - `app/api/regalos/activate/route.ts`: requiere sesión con el correo exacto del destinatario (`app/(auth)/login/page.tsx` y `app/(auth)/registro/page.tsx` prellenan `?email=`), permite elegir cohorte activa del **mismo curso comprado** (sin permitir cambiar de curso) o queda pendiente de próxima fecha (`course_leads` `avisame_proxima_fecha`), inscribe en `enrollments`, marca `activado` y avisa al comprador. Si ya estaba inscrito en ese curso, muestra «Ya tienes este curso» con enlace a WhatsApp y marca revisión manual.

### D) Hub `/regalo`
- `app/(marketing)/regalo/page.tsx` + `components/regalos/GiftHubClient.tsx`:
  - Indexable, con title, description, canonical `https://www.programbi.com/regalo`, imagen OG generada con `ogImageUrl`, `BreadcrumbList`, `FAQPage` JSON-LD, incluido en `app/sitemap.ts` (`lib/seo/lastmod.ts`) y enlazado desde `components/shared/Footer.tsx`.
  - Incluye hero, mensaje de último minuto (visible 22–24 dic hora de Chile), cómo funciona en 3 pasos, catálogo curado respetando el gate de precios, beneficios reales (`textoCuotas`, `/clase-gratis`, 12 meses, entrega programada, certificado PDF), bloque campaña Navidad, bloque corporativo (5+ regalos con enlace a `/empresas` y WhatsApp), y acordeón FAQ.

### E) Campaña de Navidad y cupones personales
- `lib/campanas/regalos-navidad.ts` + `lib/regalos/pricing.ts`:
  - Ventana por defecto: **16 dic 2026 00:00 a 31 dic 2026 23:59** (`America/Santiago` con `Intl`).
  - `descuentoRegaloPct = 10`, `cuponCompradorPct = 10` (1 uso, 60 días), `permitirAcumular = false` (regla elegida: no acumula por defecto, gana el mayor descuento entre la promo vigente y el 10 % de regalo).
  - Cupones personales almacenados en `gift_buyer_coupons` (solo `service_role`, sin exposición pública), integrados en `validateCouponAction` y `adminIncrementCouponUsedCount` (`lib/supabase/comunidad-ai.ts`) y `PagoClient.tsx`.

### G) Bases legales
- `app/(marketing)/regalo/bases/page.tsx` (`noindex, nofollow`) con el texto completo de `programbi-bases-promo-navidad-16dic.md` conectado a `CAMPANA_REGALOS_CONFIG` y `DATOS_LEGALES_REGALOS`, enlazando `/privacidad` y `/terminos`.

### H) Medición GA4 e I) Administración
- `lib/analytics/marketing.ts`, `components/shared/MarketingAnalytics.tsx` y `ANALYTICS.md`: eventos `gift_start`, `gift_lead`, `purchase` (con `item_category: "regalo"`), `gift_shared`, `gift_opened`, `gift_activated` y `coupon_redeemed` sin PII ni tokens.
- `app/(admin)/admin/regalos/page.tsx`, `components/admin/AdminRegalosClient.tsx`, `components/admin/nav.ts` y APIs `app/api/admin/regalos/*`: tabla con filtros, búsqueda, reenvío de correos, corrección de correo, anulación con confirmación, exportación CSV y auditoría en `gift_audit_logs`.

### Archivos creados y modificados
- **Creados:**
  - `supabase/migrations/20261216000000_regalos.sql`
  - `lib/campanas/regalos-navidad.ts`
  - `lib/regalos/{pricing,crypto,tokens,validation,qr,certificate-pdf,emails,cron,service}.ts`
  - `app/api/regalos/{verify,activate,certificado,corregir-correo}/route.ts`
  - `app/api/cron/regalos/route.ts`
  - `app/api/admin/regalos/route.ts` y `app/api/admin/regalos/[id]/{reenviar,correo,anular}/route.ts`
  - `components/regalos/{regalos.module.css,GiftBoxIllustration.tsx,GiftHubClient.tsx,GiftCheckoutClient.tsx,GiftConfirmationClient.tsx,GiftOpenClient.tsx,GiftCorrectEmailClient.tsx}`
  - `app/(marketing)/regalo/{page.tsx,comprar/page.tsx,confirmacion/page.tsx,corregir/page.tsx,bases/page.tsx,[token]/page.tsx}`
  - `components/admin/AdminRegalosClient.tsx` y `app/(admin)/admin/regalos/page.tsx`
  - `tests/regalos/{run-tests.mjs,tokens.test.ts,validation.test.ts,pricing.test.ts,qr-pdf.test.ts,cron-idempotency.test.ts}`
- **Modificados:**
  - `app/(marketing)/cursos/[slug]/CourseDetailClient.tsx`, `app/(marketing)/pago/PagoClient.tsx`, `app/(auth)/login/page.tsx`, `app/(auth)/registro/page.tsx`
  - `app/api/mp/{create,return}/route.ts`, `app/api/mercadopago/webhook/route.ts`
  - `lib/pago/guest-user.ts`, `lib/supabase/comunidad-ai.ts`, `lib/email/mailersend.ts`, `lib/analytics/marketing.ts`, `lib/seo/{indexabilidad,lastmod}.ts`
  - `components/shared/{Footer,MarketingAnalytics}.tsx`, `components/admin/nav.ts`
  - `app/sitemap.ts`, `proxy.ts`, `vercel.json`, `ANALYTICS.md`

---

## 2. Rama y commits
- Rama: `feat/regalos` en worktree `C:\dev\programbi-regalos` (creada desde `origin/main`).
- Sin merge a `main`, sin `git push` y sin deploy.
- El checkout principal `C:\Users\manue\OneDrive\Desktop\Programbi-web\platform` y `C:\dev\programbi-conversion-15dic` no fueron modificados.

---

## 3. Migraciones SQL pendientes de aplicar
Manu debe aplicar manualmente en Supabase:
- `supabase/migrations/20261216000000_regalos.sql` (crea `public.course_gifts`, `public.gift_buyer_coupons`, `public.gift_audit_logs`, índices, constraints, RLS activo y `REVOKE ALL` a `anon`/`authenticated`).

---

## 4. Variables de entorno necesarias
- **Existentes requeridas:** `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `MERCADOPAGO_ACCESS_TOKEN` (y opcionales por país `MERCADOPAGO_ACCESS_TOKEN_<PAIS>`), `MERCADOPAGO_WEBHOOK_SECRET`, `SES_SMTP_HOST`, `SES_SMTP_PORT`, `SES_SMTP_USER`, `SES_SMTP_PASS`, `SES_FROM_EMAIL`, `CRON_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_APP_URL`.
- **Nueva recomendada (opcional con fallback):** `GIFT_TOKEN_SECRET` (si no se define, usa `PAYMENT_CONFIRMATION_SECRET` / `SUPABASE_SERVICE_ROLE_KEY`).

---

## 5. Qué debe configurar Manu
1. **Acumulación del 10 % de regalo:** en `lib/campanas/regalos-navidad.ts`, `CAMPANA_REGALOS_CONFIG.permitirAcumular` está en `false` (aplica el mayor descuento entre la promo vigente y el 10 %). Cambiar a `true` si se desea sumar ambos descuentos.
2. **Frecuencia del cron en `vercel.json`:** quedó configurado `/api/cron/regalos` cada 15 minutos (`*/15 * * * *`), lo cual requiere **Vercel Pro**. Si el proyecto corre en plan Hobby (que permite solo 1 cron diario por tarea), ajustar `schedule` a un horario diario (ej. `0 12 * * *`) o disparar `GET /api/cron/regalos` con `Authorization: Bearer $CRON_SECRET` desde un cron externo cada 15 minutos.
3. **Textos de temporada:** `CAMPANA_REGALOS_CONFIG.temporada` y `TEXTOS_TEMPORADA` en `lib/campanas/regalos-navidad.ts` permiten cambiar de `navidad` a `dia_padre`, `dia_madre`, `cumpleanos` o `egreso`.

---

## 6. Resultados de verificación
- `npx tsc --noEmit`: **OK (0 errores)**.
- `npm run lint` (todo el repositorio): falló por 777 errores preexistentes en archivos ajenos a Regalos (`lib/supabase/tracking.ts`, `scripts/check-isr-policy.cjs`, etc.).
- `npx eslint` sobre todos los archivos nuevos de Regalos (`lib/campanas/regalos-navidad.ts`, `lib/regalos/*`, `components/regalos/*`, `components/admin/AdminRegalosClient.tsx`, `app/(marketing)/regalo/*`, `app/(admin)/admin/regalos/*`, `app/api/regalos/*`, `app/api/cron/regalos/*`, `app/api/admin/regalos/*`, `tests/regalos/*`): **OK (0 errores, 0 warnings)**.
- `node tests/regalos/run-tests.mjs`: **OK** — pasaron los 5 archivos (`tokens.test.ts`, `validation.test.ts`, `pricing.test.ts`, `qr-pdf.test.ts`, `cron-idempotency.test.ts`).
- `npm run build` (`next build --webpack`): **OK (exit code 0)**, generando `/regalo`, `/regalo/bases`, `/regalo/comprar`, `/regalo/confirmacion`, `/regalo/corregir`, `/regalo/[token]` y `/admin/regalos`. *(Nota: requirió `.env.local` en el worktree para la recolección de rutas con Supabase durante el build).*

---

## 7. Descripción de las superficies nuevas (escritorio y móvil)
- Todas las superficies usan los tokens de ProgramBI (`#111214`, `#f7f7f8`, `#ffffff`, `#4b5058`) con acento festivo contenido en CSS Module (`regalos.module.css`: verde pino `#134E3A` y dorado `#9A7432`/`#C9A45C`), diseño móvil primero (360 px+), botones >= 44 px de alto, contraste WCAG AA y soporte de `prefers-reduced-motion`.
- **`/regalo`:** Hero editorial con composición de caja de regalo SVG (`GiftBoxIllustration`), banner de campaña, cómo funciona en 3 pasos, catálogo curado en 4 grupos con gate de precios, beneficios, bloque corporativo (5+ regalos) y FAQ acordeón.
- **`/regalo/comprar`:** Dos columnas en escritorio (formulario a la izquierda y resumen fijo a la derecha; apilado en móvil) con gate de precio integrado.
- **`/regalo/confirmacion`:** Tarjeta tipo carta con enlace único copiable, botón WhatsApp, descarga PDF, aviso de verificación y tarjeta del cupón personal de comprador.
- **`/regalo/[token]`:** Caja cerrada con verificación por correo; tras validar, animación de apertura de tapa y lazo (`framer-motion` con fallback en `prefers-reduced-motion`), dedicatoria, curso fijo y selector de cohorte.
- **`/regalo/bases`:** Documento limpio y legible con todas las cláusulas legales y enlaces a `/privacidad` y `/terminos`.
- **`/admin/regalos`:** Tabla filtrable y buscable con acciones administrativas y exportación CSV.

---

## 8. Dejado fuera
- **Flow (`app/api/flow/create/route.ts`):** no se integró modo regalo en Flow porque ningún componente del frontend lo invoca hoy; todo el checkout del sitio usa Mercado Pago (`/api/mp/create`).
- **Capturas visuales en navegador real:** no se levantó servidor de desarrollo ni Playwright para capturas, por lo que la validación visual se basó en compilación, tipado y diseño responsivo en CSS/JSX.
- **Aplicación de migración SQL en Supabase:** dejada pendiente para revisión y ejecución manual por Manu según lo indicado.

---

## 9. Nota sobre marcadores legales
Los marcadores **`[RAZÓN SOCIAL]`**, **`[RUT]`**, **`[DOMICILIO]`** y **`[CORREO DE CONTACTO]`** (junto con los marcadores de confirmación de países, mayoría de edad y política de reembolso) quedaron centralizados en **`DATOS_LEGALES_REGALOS`** dentro de `lib/campanas/regalos-navidad.ts` y se renderizan en `app/(marketing)/regalo/bases/page.tsx`.
