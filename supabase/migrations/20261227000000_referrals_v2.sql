-- ProgramBI referrals v2
-- Atribución directa a compra (sin exigir registro previo), tracking de clicks
-- y soporte completo para el flujo de pagos online (MercadoPago, Flow y regalos).
-- 100% idempotente: incluye también la columna prospect_user_id de 20260907000000_referrals_signup.sql.

alter table public.referrals
  add column if not exists prospect_user_id uuid references auth.users(id) on delete set null,
  add column if not exists payment_id uuid references public.payments(id) on delete set null,
  add column if not exists order_id text,
  add column if not exists course_slugs text[] not null default '{}',
  add column if not exists amount_clp bigint,
  add column if not exists currency text not null default 'CLP',
  add column if not exists paid_amount numeric(14,2),
  add column if not exists attributed_via text not null default 'link',
  add column if not exists auto_confirmed boolean not null default false;

create unique index if not exists referrals_prospect_user_id_uidx
  on public.referrals (prospect_user_id)
  where prospect_user_id is not null;

create unique index if not exists referrals_order_id_uidx
  on public.referrals (order_id)
  where order_id is not null;

create index if not exists referrals_prospect_email_lower_idx
  on public.referrals (lower(prospect_email))
  where prospect_email is not null;

alter table public.referral_commissions
  add column if not exists order_id text;

create unique index if not exists referral_commissions_order_id_uidx
  on public.referral_commissions (order_id)
  where order_id is not null;

create table if not exists public.referral_clicks (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.referrers(id) on delete cascade,
  referral_code text not null,
  landing_path text not null default '/cursos',
  visitor_hash text not null,
  day_bucket date not null default current_date,
  created_at timestamptz not null default now()
);

create unique index if not exists referral_clicks_dedupe_uidx
  on public.referral_clicks (referrer_id, visitor_hash, day_bucket);

create index if not exists referral_clicks_referrer_idx
  on public.referral_clicks (referrer_id, created_at desc);

alter table public.referral_clicks enable row level security;

revoke all on public.referral_clicks from anon, authenticated;
grant select, insert, update, delete on public.referral_clicks to service_role;

comment on column public.referrals.prospect_user_id is
  'Usuario de ProgramBI ligado al referido (registro o compra invitado).';
comment on column public.referrals.order_id is
  'Orden de pago (commerceOrder / flow_order) atribuida a este referido.';
comment on column public.referrals.attributed_via is
  'Cómo se atribuyó: link, code, lead, prior_touch, signup, manual.';
comment on table public.referral_clicks is
  'Visitas deduplicadas por día a links de referido (hash SHA-256 sin PII).';

-- Repara cualquier código corrupto generado por el antiguo bug de overflow con "undefined"
update public.referrers
set referral_code = 'PB' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6))
where referral_code ilike '%undefined%'
   or length(referral_code) > 16;
