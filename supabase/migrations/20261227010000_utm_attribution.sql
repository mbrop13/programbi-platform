-- No aplicar sin OK explícito de Manu
-- Migración aditiva: atribución UTM, click ids, referrer y landing (último toque + primer toque 30 días).
-- No modifica columnas existentes, políticas RLS, grants ni triggers.

begin;

do $migration$
declare
  t text;
  idx_col text;
  idx_name text;
begin
  foreach t in array array['course_leads', 'leads_magnet', 'payments', 'enrollments'] loop
    execute format($sql$
      alter table public.%I
        add column if not exists utm_source text,
        add column if not exists utm_medium text,
        add column if not exists utm_campaign text,
        add column if not exists utm_content text,
        add column if not exists utm_term text,
        add column if not exists fbclid text,
        add column if not exists ttclid text,
        add column if not exists gclid text,
        add column if not exists referrer text,
        add column if not exists landing_page text,
        add column if not exists first_utm_source text,
        add column if not exists first_utm_medium text,
        add column if not exists first_utm_campaign text,
        add column if not exists first_utm_content text,
        add column if not exists first_utm_term text,
        add column if not exists first_fbclid text,
        add column if not exists first_ttclid text,
        add column if not exists first_gclid text,
        add column if not exists first_referrer text,
        add column if not exists first_landing_page text,
        add column if not exists first_touch_at timestamptz
    $sql$, t);

    idx_col := case when t = 'enrollments' then 'enrolled_at' else 'created_at' end;
    idx_name := t || '_utm_source_' || idx_col || '_idx';
    execute format(
      'create index if not exists %I on public.%I (utm_source, %I)',
      idx_name,
      t,
      idx_col
    );

    -- Comentarios: último toque
    execute format('comment on column public.%I.utm_source is %L', t, 'Último toque: utm_source capturado al llegar una campaña o clic nuevo (sin query en navegación interna).');
    execute format('comment on column public.%I.utm_medium is %L', t, 'Último toque: utm_medium capturado al llegar una campaña o clic nuevo.');
    execute format('comment on column public.%I.utm_campaign is %L', t, 'Último toque: utm_campaign capturado al llegar una campaña o clic nuevo.');
    execute format('comment on column public.%I.utm_content is %L', t, 'Último toque: utm_content capturado al llegar una campaña o clic nuevo.');
    execute format('comment on column public.%I.utm_term is %L', t, 'Último toque: utm_term capturado al llegar una campaña o clic nuevo.');
    execute format('comment on column public.%I.fbclid is %L', t, 'Último toque: click id de Meta (fbclid) capturado en la URL.');
    execute format('comment on column public.%I.ttclid is %L', t, 'Último toque: click id de TikTok (ttclid) capturado en la URL.');
    execute format('comment on column public.%I.gclid is %L', t, 'Último toque: click id de Google Ads (gclid) capturado en la URL.');
    execute format('comment on column public.%I.referrer is %L', t, 'Último toque: origen y ruta del referrer externo (sin query string; excluye programbi.com).');
    execute format('comment on column public.%I.landing_page is %L', t, 'Último toque: pathname de la página de aterrizaje de la señal más reciente (sin query string).');

    -- Comentarios: primer toque (ventana 30 días)
    execute format('comment on column public.%I.first_utm_source is %L', t, 'Primer toque (ventana 30 días): utm_source de la primera visita registrada.');
    execute format('comment on column public.%I.first_utm_medium is %L', t, 'Primer toque (ventana 30 días): utm_medium de la primera visita registrada.');
    execute format('comment on column public.%I.first_utm_campaign is %L', t, 'Primer toque (ventana 30 días): utm_campaign de la primera visita registrada.');
    execute format('comment on column public.%I.first_utm_content is %L', t, 'Primer toque (ventana 30 días): utm_content de la primera visita registrada.');
    execute format('comment on column public.%I.first_utm_term is %L', t, 'Primer toque (ventana 30 días): utm_term de la primera visita registrada.');
    execute format('comment on column public.%I.first_fbclid is %L', t, 'Primer toque (ventana 30 días): click id de Meta (fbclid) de la primera visita.');
    execute format('comment on column public.%I.first_ttclid is %L', t, 'Primer toque (ventana 30 días): click id de TikTok (ttclid) de la primera visita.');
    execute format('comment on column public.%I.first_gclid is %L', t, 'Primer toque (ventana 30 días): click id de Google Ads (gclid) de la primera visita.');
    execute format('comment on column public.%I.first_referrer is %L', t, 'Primer toque (ventana 30 días): origen y ruta del referrer externo inicial (sin query string).');
    execute format('comment on column public.%I.first_landing_page is %L', t, 'Primer toque (ventana 30 días): pathname de la primera página de aterrizaje (sin query string).');
    execute format('comment on column public.%I.first_touch_at is %L', t, 'Primer toque (ventana 30 días): fecha y hora UTC en que se registró el primer toque.');
  end loop;
end;
$migration$;

commit;
