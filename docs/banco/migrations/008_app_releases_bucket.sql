-- ============================================================
-- Gym Tracker — Bucket de releases do app (atualização in-app)
-- Cria o bucket público "app-releases" no Supabase Storage, onde ficam
-- os APKs e o manifesto android/latest.json lido pelo app ao abrir.
-- Rodar no Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================

-- Bucket público: leitura via URL pública não passa por RLS.
-- Escrita: nenhuma policy de INSERT/UPDATE é criada, então só a
-- service_role (usada pelo script scripts/release-android.ps1) consegue subir arquivos.
insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'app-releases',
  'app-releases',
  true,
  array['application/vnd.android.package-archive', 'application/json']
)
on conflict (id) do nothing;
