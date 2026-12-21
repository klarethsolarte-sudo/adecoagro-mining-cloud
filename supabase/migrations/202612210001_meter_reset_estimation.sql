-- Executar uma vez no Supabase SQL Editor.
-- Metadados para auditoria e correção de reinicializações do contador.
alter table public.daily_reports
  add column if not exists meter_reset_detected boolean not null default false,
  add column if not exists meter_reset_estimated_kwh numeric,
  add column if not exists meter_reset_previous_reading numeric,
  add column if not exists meter_reset_base_reading numeric;

alter table public.daily_reports
  drop constraint if exists daily_reports_meter_reset_estimated_nonnegative,
  add constraint daily_reports_meter_reset_estimated_nonnegative
    check (meter_reset_estimated_kwh is null or meter_reset_estimated_kwh >= 0);

comment on column public.daily_reports.meter_reset_detected is
  'Indica que a leitura do medidor caiu e iniciou um novo ciclo.';
comment on column public.daily_reports.meter_reset_estimated_kwh is
  'Consumo estimado do dia do reset pela média dos últimos sete dias válidos; pode ser corrigido manualmente.';
comment on column public.daily_reports.meter_reset_previous_reading is
  'Última leitura conhecida antes da reinicialização do medidor.';
comment on column public.daily_reports.meter_reset_base_reading is
  'Nova leitura-base do medidor após a reinicialização.';
