-- ADECOAGRO MINING CLOUD: RPM de operação da moagem
-- Aplicar no SQL Editor do Supabase antes de habilitar o novo campo.
alter table public.daily_reports
  add column if not exists rpm_moagem numeric(10,2);

comment on column public.daily_reports.rpm_moagem is
  'RPM de operação da moagem de cana; valor informado no relatório do turno.';
