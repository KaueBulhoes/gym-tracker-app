-- ============================================================
-- Gym Tracker — Tempo de execução por exercício
-- Cria a tabela workout_session_exercise_times (N por sessão),
-- preenchida pelo mini-cronômetro do accordion na tela de treino.
-- Rodar no Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================

-- 1. workout_session_exercise_times (N:1 com workout_sessions)
create table public.workout_session_exercise_times (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_name text not null,
  duration_seconds integer not null check (duration_seconds >= 0),
  created_at timestamptz not null default now()
);

-- ============================================================
-- Índices
-- ============================================================

create index idx_workout_session_exercise_times_session_id on public.workout_session_exercise_times(session_id);
create index idx_workout_session_exercise_times_exercise_name on public.workout_session_exercise_times(exercise_name);

-- ============================================================
-- RLS (Row Level Security)
-- ============================================================

alter table public.workout_session_exercise_times enable row level security;

-- workout_session_exercise_times: via JOIN com workout_sessions
create policy "workout_session_exercise_times_select" on public.workout_session_exercise_times for select
  using (exists (select 1 from public.workout_sessions where id = session_id and user_id = auth.uid()));
create policy "workout_session_exercise_times_insert" on public.workout_session_exercise_times for insert
  with check (exists (select 1 from public.workout_sessions where id = session_id and user_id = auth.uid()));
create policy "workout_session_exercise_times_update" on public.workout_session_exercise_times for update
  using (exists (select 1 from public.workout_sessions where id = session_id and user_id = auth.uid()));
create policy "workout_session_exercise_times_delete" on public.workout_session_exercise_times for delete
  using (exists (select 1 from public.workout_sessions where id = session_id and user_id = auth.uid()));
