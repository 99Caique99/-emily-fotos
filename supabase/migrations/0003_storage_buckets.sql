-- Emily Fotos — buckets de Storage
--
-- Os dois buckets ficam privados (public = false) e propositalmente SEM
-- policies de storage.objects para os papéis "anon"/"authenticated": todo
-- acesso (upload do admin, leitura de preview, download de original) passa
-- por um Route Handler que usa a service_role key (que ignora RLS) e emite
-- uma signed URL de curta duração depois de validar RBAC em código. Isso
-- evita expor qualquer regra de acesso a arquivo diretamente ao navegador.
insert into storage.buckets (id, name, public, file_size_limit)
values
  ('originals', 'originals', false, 209715200), -- 200MB por arquivo (RAW pode chegar perto disso)
  ('previews', 'previews', false, 10485760)      -- 10MB por preview (JPG comprimido)
on conflict (id) do nothing;
