# Tela: Home

**Arquivo:** `src/screens/Home/HomeScreen/HomeScreen.tsx`
**Data:** 2026-04-12

## O que o usuário faz

Tela principal do app após login. Vê métricas do seu treino e lista dos treinos cadastrados. A seção "Próximo Treino" só aparece após o usuário pressionar "Começar Treino" pela primeira vez.

## Seções

1. **Header** (fixo, fora do scroll; altura = status bar + `headerTopGap` + `headerBodyHeight`, igual às outras telas) — Boas-vindas com nome do usuário e botão de perfil, que abre o menu com: Configurações, Fichas, Estatísticas, Exercícios e Sair (desde 2026-12-29; antes: Editar perfil, Exercícios, Dark/Light Mode, Manter tela ativa e Sair)
2. **Meta Semanal** — Card roxo com progresso X/Y, barra de progresso e texto motivacional
3. **Métricas** — 2 cards: último treino (nome do dia ou "-") e total de treinos no mês
4. **Começar Treino** — Card destacado visível quando há planos salvos mas nenhum treino iniciado. Botão ativa `lastCompleted` no store
5. **Próximo Treino** — Card destacado com badge "Próximo", aparece somente após o usuário ter iniciado. Mostra o próximo dia na rotação
6. **Meus Treinos** — Accordion (inicia fechado) com todos os dias de todos os planos salvos. Cada dia mostra o nome em destaque, a descrição embaixo em fonte menor e a contagem de exercícios (desde 2026-12-29; antes era "Nome - Descrição" numa linha). É expandível mostrando exercícios com séries/reps. O próximo dia tem borda e badge amarelos. Com treino em andamento, o dia dele mostra o badge **"Em execução"** com o relógio geral (desde 2026-12-29)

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
| `countSessionsInMonth(sessions, ano, mês)` | Util | Total de treinos no mês, no fuso local (desde 2026-12-23, mesma regra do calendário de check-ins) |

## Componentes usados

- `Card` — variantes purple (meta) e highlighted (próximo treino / começar)
- `ProgressBar` — barra de progresso da meta semanal
- `Button` — botões do modal de ficha vencida (o "Começar Treino" / "Retomar treino" do accordion saiu em 2026-12-29)
- `ActiveWorkoutConflictModal` (`src/screens/Home/components/`) — modal compacto (padding 16px, botões `size="sm"`, X no canto superior direito) de escolha entre retomar o treino ativo ou zerar e começar outro dia
- `MaterialCommunityIcons` — ícones (target, dumbbell, chevron, account)

## Navegação

- **Vem de:** RootNavigator (quando há sessão ativa)
- **Vai para:** [Adicionar Plano de Treino](add-workout-plan.md) (FAB +) | [Configurações](settings.md) (menu → Configurações) | [Fichas](workout-plans.md) (menu → Fichas) | [Estatísticas](statistics.md) (menu → Estatísticas) | [Treino Ativo](active-workout.md) (play do dia) | [Exercícios](exercicios.md) (menu → Exercícios) | LoginScreen (logout)

## Loader (2026-12-21)

Enquanto a primeira carga dos planos não terminou (`useWorkoutStore.isPlansLoaded === false`) e ainda não há ficha, a Home mostra o `Loader` "Carregando seus treinos..." no lugar da seção de treinos, evitando o flash do estado sem ficha. Os botões "Renovar ficha" e "Dispensar aviso" do modal de vencimento mostram spinner e ficam bloqueados enquanto a requisição roda.

## Calendário de check-ins (2026-12-23, Lote A — F1)

- O card **"Treinos no mês"** (uma das métricas configuráveis do `useHomeStats`) virou o componente `MonthlyTotalCard` (`src/screens/Home/components/MonthlyTotalCard/`): o card inteiro é tocável, mostra `chevron-down` / `chevron-up` ao lado do número e fica com borda primária quando aberto. `accessibilityLabel="Exibir calendário de treinos do mês"`, `accessibilityState={{ expanded }}`, `accessibilityHint` com o valor ("Treinos no mês: 5").
- Tocar expande o `CheckInCalendar` **abaixo da linha de métricas**, com largura total e `LayoutAnimation` (como os accordions de treino). Tocar de novo recolhe. Se o usuário não escolheu "Treinos no mês" nas métricas, o calendário não aparece.
- O calendário (`src/screens/Home/components/CheckInCalendar/`) mostra:
  - cabeçalho "Dezembro 2026" com setas ‹ › (`Mês anterior` / `Próximo mês`). Não passa do mês atual: a seta › fica esmaecida e desabilitada. O número do card continua sendo o do mês atual;
  - dias da semana D S T Q Q S S;
  - dias com treino: círculo preenchido com a cor primária;
  - hoje: contorno de 2px (primário; em dia treinado, contorno na cor do texto);
  - dias futuros esmaecidos (opacidade 0,35);
  - rodapé "N dias treinados".
- **Nome do treino** (`CheckInDay`, `src/screens/Home/components/CheckInDay/`): tocar num dia treinado mostra um balão acima do dia com o nome ("Push") por 2s; segurar (long press) mostra enquanto o dedo estiver no dia e some ao soltar. Mais de um treino no dia: "Push · Pull". O mesmo treino repetido no dia aparece uma vez só. Dia sem treino não faz nada. Nas colunas de domingo e sábado o balão alinha à borda para não sair do card.
- Acessibilidade: cada dia tem `accessibilityLabel` "23 de dezembro, treino Push" / "22 de dezembro, sem treino" (+ ", hoje").
- **Regra do dia:** um dia é "treinado" se tem pelo menos uma sessão com `finishedAt` naquele dia, no **fuso local**. O contador do card usa a mesma função (`countSessionsInMonth`), então os dois batem quando há no máximo um treino por dia.
- **Dados:** só `useWorkoutStore(s => s.sessions)`, já carregado na Home. Nenhuma query nova. Um treino finalizado agora entra no `sessions` pelo `finishWorkout` e aparece marcado ao voltar para a Home.
- Detalhes: [Calendário de check-ins](../funcionalidades/calendario-checkins.md).

## Badge "Em execução" (2026-12-29)

- Com um treino ativo, o dia dele em "Meus Treinos" troca o badge "Próximo" por **"Em execução"** com o relógio **HH:MM:SS** embaixo (sem ícone desde 2026-12-29) (relógio geral do treino; com o treino pausado o texto vira "Pausado" e o relógio para).
- Enquanto há treino ativo, só o dia em execução fica destacado (borda/ícone amarelos); o "Próximo" volta quando o treino termina ou é zerado.
- Componente [`RunningWorkoutBadge`](../../src/screens/Home/components/RunningWorkoutBadge/RunningWorkoutBadge.tsx): usa `useElapsedSeconds` e `formatClock`. É separado para que só ele re-renderize a cada segundo, não a Home inteira.

## Sem rodapé, play no card do dia (2026-12-29)

- O rodapé (Fichas · Começar · Estatísticas) foi removido. Fichas e Estatísticas foram para o menu do perfil; o conteúdo ganhou o espaço de baixo (`ContentArea` com `padding-bottom` de `spacing.xl` + inset).
- O ícone de halter de cada dia em "Meus Treinos" virou um **botão de play** (`WorkoutPlayButton`, mesmo círculo de 44px, amarelo no dia em destaque). Tocar no play faz o que o "Começar Treino" fazia: abre o dia, retoma se ele já está em andamento ou mostra o `ActiveWorkoutConflictModal` se outro dia está em andamento. Tocar no resto do card só abre/fecha a lista de exercícios.
- O botão "Começar Treino" / "Retomar treino" dentro do accordion foi removido.
- "Editar perfil" virou **Configurações**. "Light Mode" e "Manter tela ativa" saíram do menu e foram para a aba Preferências das [Configurações](settings.md).

| Situação | Play do dia | Ação |
|----------|-------------|------|
| Sem treino ativo | "Começar {dia}" | Abre o dia |
| Dia do treino ativo | "Retomar {dia}" | Abre o treino ativo |
| Outro dia, com treino ativo | "Começar {dia}" | `ActiveWorkoutConflictModal` |

## Cor e botão do dia em execução (2026-12-29)

- Três tons para o card do dia (`DayTone` em `HomeScreen.styles.ts`): **amarelo** = próximo da rotação ("treino do dia"), **verde** (`colors.success`) = treino em execução, roxo/neutro = demais. Borda, título, círculo do botão e badge seguem o tom.
- No dia em execução o play vira uma **seta →** (`arrow-right`, "Retomar {dia}"), indicando voltar para o treino.
- Com cores diferentes, o "Próximo" amarelo volta a aparecer em outro dia enquanto um treino está em execução (antes ficava escondido para não destacar dois cards da mesma cor).
- `RunningWorkoutBadge` agora verde e sem o ícone de relógio.

## Card do dia sem accordion (2026-12-29)

- O card de cada dia em "Meus Treinos" mostra só o **nome** e a **quantidade de exercícios** (a descrição saiu do card e foi para a [Visão do Treino](workout-overview.md)).
- O card **não abre mais** como accordion e o meio dele não é clicável. Só dois pontos são tocáveis:
  - **play / seta verde** à esquerda: começa ou retoma o treino (hook [`useStartWorkout`](../../src/hooks/useStartWorkout.ts), que também cuida do conflito com outro dia em andamento);
  - **seta →** à direita (no lugar da seta ⌄ do accordion): abre a [Visão do Treino](workout-overview.md).
- Saíram da Home a lista de exercícios expandida, a chave dos conjugados e os estilos `WorkoutAccordionBody`, `WorkoutDetail*`, `Conjugated*` e `WorkoutAccordionDescription`. `ActiveWorkoutConflictModal` foi para `src/components/`.
