-- ADECOAGRO MINING CLOUD: moagem RPM nos relatórios operacionais
alter table public.daily_reports
  add column if not exists milling_rpm numeric(10,2);

comment on column public.daily_reports.milling_rpm is
  'RPM de operação da moagem informado no relatório do turno.';
