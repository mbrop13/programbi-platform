-- No aplicar sin OK explícito de Manu
-- Atribución opcional. No modifica las políticas ni los permisos de las tablas existentes.
begin;

do $migration$
declare
  t text;
  col text;
  allowed text;
  constraint_name text;
begin
  foreach t in array array['course_leads', 'leads_magnet', 'payments'] loop
    execute format('alter table public.%I
      add column if not exists ab_experiment text,
      add column if not exists ab_variant text,
      add column if not exists device_type text,
      add column if not exists ab_visitor_id uuid', t);
    foreach col in array array['ab_variant', 'device_type'] loop
      constraint_name := t || '_' || col || '_check';
      if not exists (
        select 1 from pg_constraint
        where conrelid = format('public.%I', t)::regclass and conname = constraint_name
      ) then
        allowed := case when col = 'ab_variant' then '''A'', ''B''' else '''mobile'', ''desktop''' end;
        execute format('alter table public.%I add constraint %I
          check (%I is null or %I in (%s)) not valid', t, constraint_name, col, col, allowed);
      end if;
    end loop;
    execute format('create index if not exists %I on public.%I (ab_experiment, ab_variant, created_at)
      where ab_variant is not null', t || '_ab_created_idx', t);
    execute format('comment on column public.%I.ab_experiment is %L', t, 'Experimento activo al crear la fila. NULL en preview.');
    execute format('comment on column public.%I.ab_variant is %L', t, 'Asignación efectiva A o B al crear el lead o pago.');
    execute format('comment on column public.%I.device_type is %L', t, 'Último viewport observado. Mobile por debajo de 768 px.');
    execute format('comment on column public.%I.ab_visitor_id is %L', t, 'UUID anónimo del navegador para deduplicar conversiones por exposición.');
  end loop;
end;
$migration$;

create table if not exists public.ab_exposures (
  experiment_id text not null,
  visitor_id uuid not null,
  variant text not null check (variant in ('A', 'B')),
  device_type text not null check (device_type in ('mobile', 'desktop')),
  created_at timestamptz not null default now(),
  primary key (experiment_id, visitor_id)
);
alter table public.ab_exposures enable row level security;
revoke all on table public.ab_exposures from public, anon, authenticated;
grant select, insert on table public.ab_exposures to service_role;
create index if not exists ab_exposures_created_idx on public.ab_exposures (experiment_id, created_at);
comment on table public.ab_exposures is 'Primera exposición por experimento y navegador anónimo. Solo backend.';
commit;
