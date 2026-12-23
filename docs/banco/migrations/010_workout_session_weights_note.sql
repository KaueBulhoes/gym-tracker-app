-- ============================================================
-- Gym Tracker — Observação única por exercício
-- Troca a observação por série (notes text[], migration 009) por
-- um texto único por exercício: coluna note (text).
--
-- Idempotente: pode ser rodada mais de uma vez.
-- - Cria a coluna note se ainda não existir.
-- - Copia as observações antigas (notes) para note, uma por linha,
--   só onde note ainda está vazia e o resultado não é vazio.
-- - NÃO remove notes: a versão instalada no celular ainda grava
--   nessa coluna. Uma migration futura fará o drop.
-- O RLS existente da tabela (via JOIN com workout_sessions) já
-- cobre a coluna nova: não há policy a criar.
-- Rodar no Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================

alter table public.workout_session_weights
  add column if not exists note text;

update public.workout_session_weights
set note = array_to_string(array_remove(notes, ''), E'\n')
where note is null
  and notes is not null
  and array_to_string(array_remove(notes, ''), E'\n') <> '';

comment on column public.workout_session_weights.note is
  'Observação do exercício (texto único, até 300 caracteres). Null = sem observação.';

comment on column public.workout_session_weights.notes is
  'DEPRECATED (2026-12-23): substituída por note. Mantida só para versões antigas do app; será removida em migration futura.';
