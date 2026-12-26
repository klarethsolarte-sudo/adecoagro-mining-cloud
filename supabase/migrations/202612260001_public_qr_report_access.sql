-- Permite abrir um relatório específico pelo QR Code sem autenticação.
-- A função retorna somente o registro cujo UUID foi incluído no QR;
-- não concede SELECT público na tabela daily_reports.
create or replace function public.get_public_daily_report(p_report_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select to_jsonb(report_row)
  from public.daily_reports as report_row
  where report_row.id = p_report_id
  limit 1;
$$;

revoke all on function public.get_public_daily_report(uuid) from public;
grant execute on function public.get_public_daily_report(uuid) to anon, authenticated;
