-- Public, read-only access to one operational report by its UUID.
-- The QR URL never exposes the reports history or write operations.
create or replace function public.get_public_daily_report(p_report_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $function$
  select to_jsonb(r) - 'created_by'
  from public.daily_reports as r
  where r.id = p_report_id
  limit 1;
$function$;

revoke all on function public.get_public_daily_report(uuid) from public;
grant execute on function public.get_public_daily_report(uuid) to anon, authenticated;
