-- Migration: Funcionalidad «Regalos» (compra de cursos como regalo, cupones de comprador y auditoría)
-- File: supabase/migrations/20261216000000_regalos.sql
--
-- NO aplicar automáticamente: Manu revisa y aplica esta migración en Supabase.
--
-- Seguridad:
--   - RLS activo en las 3 tablas, sin policies públicas.
--   - REVOKE ALL a anon y authenticated; solo backend (service_role) lee y escribe.
--   - En course_gifts se guarda token_hash (SHA-256 hex) para búsqueda y token_ciphertext
--     (AES-256-GCM) para reconstruir la URL en confirmación/PDF/cron sin guardar el token plano.
--   - Regla central: el curso y nivel son fijos (sin columna de curso alternativo).

CREATE TABLE IF NOT EXISTS public.course_gifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  commerce_order TEXT NOT NULL UNIQUE,
  payment_id UUID,

  -- Token criptográfico (>= 128 bits): búsqueda solo por hash SHA-256
  token_hash TEXT UNIQUE,
  token_ciphertext TEXT,

  status TEXT NOT NULL DEFAULT 'pendiente_pago'
    CHECK (status IN (
      'pendiente_pago',
      'pagado',
      'entregado',
      'abierto',
      'activado',
      'expirado',
      'anulado'
    )),

  -- Curso fijo comprado (no intercambiable)
  course_slug TEXT NOT NULL,
  course_title TEXT NOT NULL,
  level_name TEXT NOT NULL DEFAULT 'Básico',

  -- Monto y moneda cobrados en servidor
  pais TEXT NOT NULL DEFAULT 'cl',
  currency TEXT NOT NULL DEFAULT 'CLP',
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  base_amount NUMERIC(12, 2),
  gift_discount_pct INTEGER NOT NULL DEFAULT 0 CHECK (gift_discount_pct BETWEEN 0 AND 100),
  campaign_code TEXT,

  -- Comprador (quien regala)
  buyer_user_id UUID,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_whatsapp TEXT,

  -- Destinatario (quien recibe)
  recipient_name TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  personal_message TEXT,
  is_self_gift BOOLEAN NOT NULL DEFAULT FALSE,

  -- Programación de entrega (guardada en UTC)
  delivery_mode TEXT NOT NULL DEFAULT 'now'
    CHECK (delivery_mode IN ('now', 'christmas_eve', 'christmas_morning', 'custom')),
  scheduled_delivery_at TIMESTAMPTZ NOT NULL,

  -- Activación
  selected_start_date TEXT,
  awaiting_next_cohort BOOLEAN NOT NULL DEFAULT FALSE,
  activated_user_id UUID,

  -- Revisión manual (por ejemplo, si ya estaba inscrito o contracargo post-activación)
  needs_manual_review BOOLEAN NOT NULL DEFAULT FALSE,
  manual_review_reason TEXT,

  -- Timestamps de ciclo de vida y notificaciones
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ,
  buyer_email_sent_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  delivery_sending_at TIMESTAMPTZ,
  opened_at TIMESTAMPTZ,
  buyer_opened_notified_at TIMESTAMPTZ,
  activated_at TIMESTAMPTZ,
  buyer_activated_notified_at TIMESTAMPTZ,
  reminder_14d_sent_at TIMESTAMPTZ,
  expiry_30d_notice_sent_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  expired_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  last_email_error TEXT,

  CONSTRAINT course_gifts_pais_lower CHECK (pais = lower(pais)),
  CONSTRAINT course_gifts_pais_format CHECK (pais ~ '^[a-z]{2}$'),
  CONSTRAINT course_gifts_buyer_email_len CHECK (char_length(buyer_email) BETWEEN 5 AND 254),
  CONSTRAINT course_gifts_buyer_email_lower CHECK (buyer_email = lower(buyer_email)),
  CONSTRAINT course_gifts_buyer_email_format CHECK (buyer_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  CONSTRAINT course_gifts_recipient_email_len CHECK (char_length(recipient_email) BETWEEN 5 AND 254),
  CONSTRAINT course_gifts_recipient_email_lower CHECK (recipient_email = lower(recipient_email)),
  CONSTRAINT course_gifts_recipient_email_format CHECK (recipient_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  CONSTRAINT course_gifts_personal_message_len CHECK (personal_message IS NULL OR char_length(personal_message) <= 300)
);

CREATE INDEX IF NOT EXISTS idx_course_gifts_token_hash
  ON public.course_gifts (token_hash)
  WHERE token_hash IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_course_gifts_pending_delivery
  ON public.course_gifts (status, scheduled_delivery_at)
  WHERE status = 'pagado' AND delivered_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_course_gifts_reminder_14d
  ON public.course_gifts (status, delivered_at)
  WHERE status IN ('entregado', 'abierto') AND reminder_14d_sent_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_course_gifts_expirable
  ON public.course_gifts (status, expires_at)
  WHERE status IN ('pagado', 'entregado', 'abierto');

CREATE INDEX IF NOT EXISTS idx_course_gifts_buyer_email
  ON public.course_gifts (buyer_email);

CREATE INDEX IF NOT EXISTS idx_course_gifts_recipient_email
  ON public.course_gifts (recipient_email);

CREATE INDEX IF NOT EXISTS idx_course_gifts_created_at
  ON public.course_gifts (created_at DESC);

ALTER TABLE public.course_gifts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.course_gifts FROM anon, authenticated;

COMMENT ON TABLE public.course_gifts IS
  'Regalos de cursos comprados en ProgramBI. Acceso exclusivo vía service_role.';

-- Cupones personales emitidos a quien compra un regalo (10% un solo uso, 60 días)
CREATE TABLE IF NOT EXISTS public.gift_buyer_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_id UUID NOT NULL UNIQUE REFERENCES public.course_gifts(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  owner_email TEXT NOT NULL,
  discount_percentage INTEGER NOT NULL CHECK (discount_percentage BETWEEN 1 AND 100),
  allow_stacking BOOLEAN NOT NULL DEFAULT FALSE,
  campaign_code TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  used_at TIMESTAMPTZ,
  used_commerce_order TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT gift_buyer_coupons_code_upper CHECK (code = upper(code)),
  CONSTRAINT gift_buyer_coupons_owner_email_len CHECK (char_length(owner_email) BETWEEN 5 AND 254),
  CONSTRAINT gift_buyer_coupons_owner_email_lower CHECK (owner_email = lower(owner_email)),
  CONSTRAINT gift_buyer_coupons_owner_email_format CHECK (owner_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
);

CREATE INDEX IF NOT EXISTS idx_gift_buyer_coupons_owner_email
  ON public.gift_buyer_coupons (owner_email);

CREATE INDEX IF NOT EXISTS idx_gift_buyer_coupons_active_expires
  ON public.gift_buyer_coupons (is_active, expires_at)
  WHERE is_active = TRUE AND used_at IS NULL;

ALTER TABLE public.gift_buyer_coupons ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.gift_buyer_coupons FROM anon, authenticated;

COMMENT ON TABLE public.gift_buyer_coupons IS
  'Cupones personales de un solo uso emitidos al comprador de un regalo. Acceso exclusivo vía service_role.';

-- Registro de auditoría (intentos fallidos, reenvíos, correcciones de correo, anulaciones)
CREATE TABLE IF NOT EXISTS public.gift_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_id UUID REFERENCES public.course_gifts(id) ON DELETE CASCADE,
  actor_type TEXT NOT NULL,
  actor_id UUID,
  actor_label TEXT,
  action TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gift_audit_logs_gift_created
  ON public.gift_audit_logs (gift_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_gift_audit_logs_created_at
  ON public.gift_audit_logs (created_at DESC);

ALTER TABLE public.gift_audit_logs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.gift_audit_logs FROM anon, authenticated;

COMMENT ON TABLE public.gift_audit_logs IS
  'Auditoría de acciones sobre regalos (admin, comprador, destinatario, cron, webhook). Acceso exclusivo vía service_role.';
