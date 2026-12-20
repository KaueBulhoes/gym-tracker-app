-- ============================================================
-- Gym Tracker — Catálogo de exercícios
-- Tabela global (somente leitura para o app) com os exercícios
-- padrão vindos do scrapper (ExRx, curado em PT-BR).
-- Rodar no Supabase SQL Editor (https://supabase.com/dashboard)
-- Depois rodar 004_seed_exercises.sql para popular.
-- ============================================================

-- 1. exercises
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  muscle_group text not null check (muscle_group in (
    'chest', 'back', 'shoulders', 'biceps', 'triceps',
    'quadriceps', 'hamstrings', 'glutes', 'calves', 'core'
  )),
  target_muscle text not null,
  secondary_muscles text[] not null default '{}',
  equipment text not null,
  equipment_category text not null check (equipment_category in (
    'machine', 'free_weight', 'bodyweight', 'functional'
  )),
  exercise_kind text not null check (exercise_kind in ('compound', 'isolation')),
  source_name text not null default 'exrx',
  source_url text,
  media_url text,
  created_at timestamptz not null default now(),
  constraint exercises_name_unique unique (name)
);

-- ============================================================
-- Índices
-- ============================================================

create index idx_exercises_muscle_group on public.exercises(muscle_group);

-- ============================================================
-- RLS (Row Level Security)
-- ============================================================

alter table public.exercises enable row level security;

-- Leitura liberada para qualquer usuário autenticado.
-- Sem políticas de insert/update/delete: o catálogo só é alterado
-- pelo SQL Editor (service role), nunca pelo app.
create policy "exercises_select" on public.exercises for select
  to authenticated
  using (true);
