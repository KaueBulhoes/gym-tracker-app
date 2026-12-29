# Backlog

## MVP (Prioridade Alta) — Concluído

- [x] Setup inicial do projeto React Native CLI + TypeScript (2026-04-07)
- [x] Configurar Supabase (auth, tabelas, RLS) (2026-04-07)
- [x] Tela de login/cadastro (2026-04-07)
- [x] Tela principal com lista de treinos (2026-04-09)
- [x] Registro de treino (exercício, séries, reps, carga) (2026-04-11)
- [x] Timer de descanso entre séries (2026-04-11)

## Fase 2 (Prioridade Média) — Em andamento

- [ ] Histórico de treinos
- [ ] Gráficos de evolução de carga
- [x] Planos de treino (ABC, Push/Pull/Legs, etc.) (2026-04-09) — integração Supabase completa (2026-04-13)
- [ ] Biblioteca de exercícios com filtro por grupo muscular

## Fase 3 (Futuro)

- [ ] Notificações de lembrete de treino
- [ ] Exportar dados (CSV/PDF)
- [ ] Modo offline com sync
- [ ] Tema escuro/claro
- [ ] Compartilhar treino com amigos

## Melhorias do teste na academia (2026-12-21) — Lote A

- [x] F1 — Mini-cronômetro por exercício com persistência no banco (migration 007 pendente de execução no Supabase)
- [x] F5 — Botão de fechar sem salvar no modal de carga
- [x] F6 — Loaders e bloqueio de duplo envio nas ações assíncronas
- [x] F7 — Confirmação ao desmarcar exercício concluído (substituído em 2026-12-23 pelo play + "Zerar exercício")
- [x] F8 — Logo / ícone do app (Android adaptive icon + PNGs legados; iOS AppIcon)

## Melhorias do teste na academia (2026-12-21) — Lote B

- [x] F2 — Minimizar o descanso para o header (animação `Animated`, estado `rest.minimized` persistido)
- [x] F3 — Vibração no fim do descanso (primeiro plano) e notificação com o app em segundo plano/tela desligada (`@notifee/react-native`, precisa de rebuild nativo + `pod install`)
- [x] F4 — Ícone de relógio no lugar de "Descanso:" na linha da série

## Melhorias do teste na academia (2026-12-23) — Lote A

- [x] F1 — Calendário mensal de check-ins no card "Treinos no mês" da Home, com o nome do treino ao tocar/segurar no dia (2026-12-23)
- [x] F2 — Observação por série no modal de carga, ícone ⓘ e bloco de observações no accordion, salva no Supabase e pré-preenchida no próximo treino do mesmo dia (2026-12-23; migration 009 pendente de execução no Supabase)

## Melhorias do teste na academia (2026-12-23) — Lote B

- [x] F3 — Botão de play no exercício no lugar do checkbox: accordion só consulta, um exercício ativo por vez (`activeGroupId` persistido), troca com confirmação, só o ativo conta tempo (2026-12-23)
- [x] F4 — Rodapé Finalizar/Zerar age no exercício ativo ou no dia, sempre com confirmação; "Zerar" do dia agora confirma (2026-12-23)

## Decisões em aberto

- [ ] **Carga global por exercício ou por dia?** (anotado em 2026-12-29, decisão do usuário pendente)
  - Hoje: ao começar um treino, carga e observação vêm da **última sessão do mesmo plano + dia**, casando pelo nome do exercício (`buildInitialWeights`, chamado em `ActiveWorkoutScreen`). Um exercício que aparece em dois dias (ex.: Elevação Lateral no Push e no Upper) tem carga separada em cada dia; no dia em que nunca foi preenchido, vem vazio.
  - Alternativa: carga **global** — para cada exercício, a sessão mais recente de qualquer dia/plano em que ele teve carga.
  - Pontos a decidir: a observação acompanha a carga (hoje estão no mesmo registro, `workout_session_weights`)? Séries e descansos alterados no modal (`setReps` / `rests`) continuam por dia? Existe caso em que o mesmo exercício usa cargas diferentes por dia (ex.: dia pesado × dia leve) e o global atrapalharia?
  - Não muda o banco em nenhuma das opções: é só a regra de pré-preenchimento.
