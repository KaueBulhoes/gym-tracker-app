-- ============================================================
-- Gym Tracker — Instruções dos exercícios do catálogo
-- Adiciona preparação, execução e dicas (PT-BR) em exercises
-- e corrige nomes traduzidos errado na primeira carga.
-- Rodar no Supabase SQL Editor (https://supabase.com/dashboard)
-- Ordem: 005 → 004 (re-run, preenche source_url) → 006.
-- ============================================================

alter table public.exercises
  add column if not exists preparation text[] not null default '{}',
  add column if not exists execution text[] not null default '{}',
  add column if not exists tips text[] not null default '{}';

-- Correções de nome (precisam rodar ANTES de re-executar o 004,
-- senão o upsert por nome cria linhas novas em vez de renomear).
-- "no chest pad" do ExRx significa SEM apoio no peito:
update public.exercises set name = 'Remada Sentada na Máquina (sem Apoio no Peito)'
  where name = 'Remada Sentada na Máquina (Apoio no Peito)';
update public.exercises set name = 'Remada Sentada na Máquina (sem Apoio no Peito, Tronco Reto)'
  where name = 'Remada Sentada na Máquina (Apoio no Peito, Tronco Reto)';
-- "Cable Pull-up" é barra fixa com cinto de carga ligado à polia baixa, não puxada:
update public.exercises set name = 'Barra Fixa com Carga na Polia'
  where name = 'Puxada Frontal na Polia';
