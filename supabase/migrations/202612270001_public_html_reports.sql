-- Permite leitura pública dos documentos HTML publicados por QR.
-- O envio de arquivos continua sujeito às políticas de upload existentes.
insert into storage.buckets (id, name, public)
values ('public-report-images', 'public-report-images', true)
on conflict (id) do update
set public = true;
