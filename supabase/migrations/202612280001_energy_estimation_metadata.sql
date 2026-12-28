-- Energy estimate metadata. This migration is intentionally additive:
-- existing operational reports and their meter readings are not modified.
alter table public.daily_reports
  add column if not exists energy_consumption_is_estimated boolean,
  add column if not exists energy_consumption_source text,
  add column if not exists energy_estimated_kwh numeric,
  add column if not exists energy_estimated_main_kwh numeric,
  add column if not exists energy_estimated_container_kwh numeric,
  add column if not exists energy_estimation_model_version text;

comment on column public.daily_reports.energy_consumption_is_estimated is
  'True when shift consumption is estimated rather than measured by a valid meter delta.';
comment on column public.daily_reports.energy_consumption_source is
  'Energy provenance: real_meter, estimated_historical_calibration, estimated_container_reference, or unavailable.';
comment on column public.daily_reports.energy_estimated_kwh is
  'Estimated shift kWh only; never added to a valid real meter delta for the same shift.';
comment on column public.daily_reports.energy_estimated_main_kwh is
  'Estimated kWh attributable to the 1,280 main miners.';
comment on column public.daily_reports.energy_estimated_container_kwh is
  'Estimated kWh attributable to container miners at 4 kW per active unit.';
comment on column public.daily_reports.energy_estimation_model_version is
  'Version identifier for reproducibility of the estimation method.';
