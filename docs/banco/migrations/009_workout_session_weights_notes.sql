-- ============================================================
-- Gym Tracker — Observação por série
-- Adiciona a coluna notes (text[], uma observação por série) em
-- workout_session_weights. '' = série sem observação; null = o
-- exercício não tem nenhuma observação.
-- O RLS existente da tabela (via JOIN com workout_sessions) já
-- cobre a coluna nova: não há policy a criar.
-- Rodar no Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================

alter table public.workout_session_weights
  add column if not exists notes text[];

comment on column public.workout_session_weights.notes is
  'Observação por série (índice = série). Vazio = sem observação. Null = nenhuma observação.';
