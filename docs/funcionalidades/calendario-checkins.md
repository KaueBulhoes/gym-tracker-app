# Calendário de check-ins

**Status:** Implementado (2026-12-23, Lote A — F1). Toque longo e animação precisam ser conferidos no aparelho.
**Plano:** [2026-12-23-features-academia.md](../planos/2026-12-23-features-academia.md)

## Descrição

O usuário acompanha a consistência no mês, no estilo dos apps de check-in de academia. O card "Treinos no mês" da [Home](../telas/home.md) expande um calendário mensal com os dias em que ele finalizou um treino. Tocar ou segurar num dia treinado mostra o nome do treino ("Pull", "Push", "Treino A"…).

## Composição

| Camada | Arquivo | Descrição |
|--------|---------|-----------|
| Tela | `src/screens/Home/HomeScreen/HomeScreen.tsx` | Estado `isCalendarOpen`, toggle com `LayoutAnimation`, renderiza o calendário abaixo da linha de métricas |
| Componente | `src/screens/Home/components/MonthlyTotalCard/` | Card "Treinos no mês" tocável com chevron |
| Componente | `src/screens/Home/components/CheckInCalendar/` | Cabeçalho do mês, setas, grade de semanas, rodapé "N dias treinados" e estado do balão |
| Componente | `src/screens/Home/components/CheckInDay/` | Célula do dia (marcado / hoje / futuro) com o balão do nome do treino |
| Util | `src/utils/checkInCalendar.ts` | `buildMonthGrid`, `groupSessionsByDay`, `countSessionsInMonth`, `shiftMonth`, `compareMonths`, `formatMonthTitle`, `formatDayA11y` |
| Testes | `__tests__/checkInCalendar.test.ts` | Grade (mês começando no domingo e no sábado, ano bissexto), agrupamento no fuso local, virada de mês, contagem, rótulos |
| Store | `useWorkoutStore.sessions` | Fonte dos dados (sem query nova) |

## Regras

- **Dia treinado:** pelo menos uma `WorkoutSession` com `finishedAt` naquele dia, no fuso local (`new Date(finishedAt)` + `getFullYear/getMonth/getDate`).
- O contador do card usa `countSessionsInMonth` com a mesma regra. Antes de 2026-12-23 ele comparava strings ISO com o início do mês local convertido para UTC (`toISOString`). Na prática dava o mesmo resultado, mas agora as duas contas usam a mesma função.
- Grade de semanas começando no domingo, com `null` nos dias fora do mês.
- Navegação ‹ › opcional: volta para meses anteriores, não passa do mês atual. O balão fecha ao trocar de mês.
- Balão: toque → 2s; long press → enquanto segura. Vários treinos no dia: nomes na ordem em que foram finalizados, separados por " · ". O mesmo treino feito mais de uma vez no dia aparece uma vez só (desde 2026-12-23).
- Hoje com contorno, futuro esmaecido, treinado com círculo na cor primária. Funciona nos temas claro e escuro (cores do tema: `primary`, `textInverse`, `text`, `background`).

## Persistência

Nenhuma nova. O calendário só lê as sessões já carregadas pelo `loadSessions` (Supabase) e as que o `finishWorkout` adiciona ao store.
