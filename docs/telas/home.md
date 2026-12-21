# Tela: Home

**Arquivo:** `src/screens/Home/HomeScreen/HomeScreen.tsx`
**Data:** 2026-04-12

## O que o usuário faz

Tela principal do app após login. Vê métricas do seu treino e lista dos treinos cadastrados. A seção "Próximo Treino" só aparece após o usuário pressionar "Começar Treino" pela primeira vez.

## Seções

1. **Header** (fixo, fora do scroll; altura = status bar + `headerTopGap` + `headerBodyHeight`, igual às outras telas) — Boas-vindas com nome do usuário e botão de perfil, que abre o menu com: Editar perfil, Exercícios, Dark/Light Mode, Manter tela ativa e Sair
2. **Meta Semanal** — Card roxo com progresso X/Y, barra de progresso e texto motivacional
3. **Métricas** — 2 cards: último treino (nome do dia ou "-") e total de treinos no mês
4. **Começar Treino** — Card destacado visível quando há planos salvos mas nenhum treino iniciado. Botão ativa `lastCompleted` no store
5. **Próximo Treino** — Card destacado com badge "Próximo", aparece somente após o usuário ter iniciado. Mostra o próximo dia na rotação
6. **Meus Treinos** — Accordion (inicia fechado) com todos os dias de todos os planos salvos. Cada dia é expandível mostrando exercícios com séries/reps. O próximo dia tem borda e badge amarelos

### Botão do accordion com treino em andamento (desde 2026-12-21)

| Situação | Botão | Ação |
|----------|-------|------|
| Sem treino ativo | "Começar Treino" | Abre o dia do accordion |
| Accordion do mesmo dia do treino ativo | "Retomar treino" | Abre o treino ativo, sem perder séries nem cargas |
| Accordion de outro dia, com treino ativo | "Começar Treino" | Abre o `ActiveWorkoutConflictModal`: "Você tem o treino **{dia}** em andamento" |

No modal: **Retomar {dia}** abre o treino ativo; **Zerar e começar este** chama `cancelActiveWorkout()` e abre o dia escolhido do zero. Fechar (X, toque fora ou voltar do Android) não faz nada.

## Dados e integrações

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `useAuthStore.signOut` | Store | Logout via botão de perfil |
| `useWorkoutStore.plans` | Store | Planos de treino salvos |
| `useWorkoutStore.lastCompleted` | Store | Último dia marcado como feito |
| `useWorkoutStore.startLastWorkout` | Store | Ativa o primeiro dia do último plano |
| `useWorkoutStore.sessions` | Store | Sessões finalizadas (conta treinos da semana) |
| `useWorkoutStore.activeWorkout` | Store | Treino em andamento (texto do botão e modal de conflito) |
| `useWorkoutStore.cancelActiveWorkout` | Store | Zera o treino ativo ao escolher "Zerar e começar este" |
| `useProfileStore.profile` | Store | Nome do usuário e meta semanal |
| `mockMonthlyTotal` | Mock | Total de treinos no mês |

## Componentes usados

- `Card` — variantes purple (meta) e highlighted (próximo treino / começar)
- `ProgressBar` — barra de progresso da meta semanal
- `Button` — "Começar Treino" / "Retomar treino"
- `ActiveWorkoutConflictModal` (`src/screens/Home/components/`) — modal compacto (padding 16px, botões `size="sm"`, X no canto superior direito) de escolha entre retomar o treino ativo ou zerar e começar outro dia
- `MaterialCommunityIcons` — ícones (target, dumbbell, chevron, account)

## Navegação

- **Vem de:** RootNavigator (quando há sessão ativa)
- **Vai para:** [Adicionar Plano de Treino](add-workout-plan.md) (FAB +) | [Configurações](settings.md) (menu → Editar perfil) | [Exercícios](exercicios.md) (menu → Exercícios) | LoginScreen (logout)

## Loader (2026-12-21)

Enquanto a primeira carga dos planos não terminou (`useWorkoutStore.isPlansLoaded === false`) e ainda não há ficha, a Home mostra o `Loader` "Carregando seus treinos..." no lugar da seção de treinos, evitando o flash do estado sem ficha. Os botões "Renovar ficha" e "Dispensar aviso" do modal de vencimento mostram spinner e ficam bloqueados enquanto a requisição roda.
