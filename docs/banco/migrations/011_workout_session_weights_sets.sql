-- ============================================================
-- Gym Tracker — Séries e descanso por série na sessão
-- O modal de carga do treino ativo (2026-12-29) permite adicionar
-- e excluir séries e editar o descanso de cada série. Essas
-- mudanças valem só para a sessão (o plano não muda):
-- - set_reps: repetições de cada série quando a lista de séries
--   foi alterada (null = igual ao plano).
-- - rests: descanso em segundos após cada série quando algum
--   valor foi alterado (null = descanso padrão do exercício).
--
-- Idempotente: pode ser rodada mais de uma vez.
-- O app só envia as colunas quando têm valor, então salvar treino
-- continua funcionando antes desta migration enquanto ninguém
-- alterar séries ou descanso no modal.
-- O RLS existente da tabela (via JOIN com workout_sessions) já
-- cobre as colunas novas: não há policy a criar.
-- Rodar no Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================

alter table public.workout_session_weights
  add column if not exists set_reps text[];

alter table public.workout_session_weights
  add column if not exists rests text[];

comment on column public.workout_session_weights.set_reps is
  'Repetições de cada série quando a lista de séries foi alterada na sessão. Null = igual ao plano.';

comment on column public.workout_session_weights.rests is
  'Descanso (segundos) após cada série quando alterado na sessão. Null = descanso padrão do exercício.';
