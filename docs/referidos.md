# Programa de referidos v2 — ProgramBI

Comisión: **15% del neto cobrado** de un curso abierto, curso de regalo o capacitación a empresas atribuida al link corto o código del referidor. Clawback 60 días.

## Qué cambió en v2

1. **No se exige registro previo**: el link corto (`/r/CODIGO`) redirige a `/cursos` (o a `/cursos/<slug>`, `/pago?curso=<slug>`, `/empresas`), guarda la atribución por **90 días** en cookie + `localStorage` y registra visitas deduplicadas por día en `referral_clicks`.
2. **Atribución automática al comprar**: `app/api/mp/create`, `app/api/flow/create`, `app/api/mercadopago/webhook`, `app/api/mp/return` y `lib/pago/cumplir-flow.ts` leen cookie/código/referido previo y generan automáticamente la fila `won` + comisión `payable` del 15% al confirmarse el pago (incluyendo compras como invitado y regalos).
3. **Código manual en checkout**: en `/pago` se muestra `Recomendado por <Nombre>` cuando hay cookie/código, y permite ingresar un código `PBXXXXXX` (incluso si lo pegan en el campo de cupón).
4. **Reembolsos y chargebacks**: MercadoPago llama a `handleReferralRefund()` automáticamente.
5. **Panel del referidor**: `LinkStudio` (destino Cursos / curso puntual / checkout directo / Empresas + WhatsApp + LinkedIn + copiar código), visitas reales, banner de cuenta bancaria pendiente, intros B2B en `/referidos/app/nueva` y plantillas personalizadas en `/referidos/app/recursos`.
6. **Panel Admin**: endpoint auditado `GET /api/referrals/admin/referidores/[id]/bank` para ver y copiar datos bancarios, marcar pagada desde `/admin/referidos` o `/referidos/admin/comisiones`, e indicador de migración v2.

## Paso pendiente en Supabase

En [Supabase](https://supabase.com/dashboard) → proyecto de ProgramBI → **SQL Editor** → New query, ejecuta:

`supabase/migrations/20261227000000_referrals_v2.sql`

Es 100% idempotente e incluye la columna `prospect_user_id` que faltaba de `20260907000000_referrals_signup.sql`, los campos de orden/compra directa y la tabla `referral_clicks`.

## Variable de entorno recomendada en Vercel

```
REFERRAL_BANK_KEY=<secreto de 32+ caracteres>
```

Cifra con AES-256-GCM los datos bancarios del referidor.

## Rutas principales

| Ruta | Propósito |
| --- | --- |
| `/r/[code]` | Link corto con tracking de click + cookie 90 días (soporta `?to=`, `?curso=`, `?pago=`) |
| `/referidos` | Landing pública |
| `/referidos/terminos` | Términos del programa |
| `/referidos/app` | Panel del referidor (LinkStudio, KPIs reales, actividad reciente) |
| `/referidos/app/nueva` | Formulario para presentar una empresa (intro B2B) |
| `/referidos/app/recursos` | Plantillas de WhatsApp y LinkedIn con link real |
| `/referidos/app/comisiones` | Historial de comisiones |
| `/referidos/app/perfil` | Datos bancarios cifrados |
| `/admin/referidos` | Panel admin unificado (confirmar, ver banco, marcar pagada) |
| `/referidos/admin/comisiones` | Gestión de pagos y clawbacks |
| `/api/referrals/resolve` | Valida código público (solo devuelve primer nombre) |
| `/api/referrals/click` | Registra visita deduplicada |
