# Orquestração — Feedback do teste na academia (2026-12-21)

Coordena três agentes a partir do teste real do app feito em 2026-12-21.

- [Plano de Fix](2026-12-21-fix-bugs-academia.md): 6 bugs
- [Plano de Features](2026-12-21-features-academia.md): 8 features, divididas nos lotes A e B
- Revisor: checklist no fim deste documento

Todas as branches saem de `development` e voltam para `development`. A `main` só recebe quando tudo estiver pronto e testado no aparelho.

## Decisões já tomadas (2026-12-21)

| Tema | Decisão |
|------|---------|
| Timers em segundo plano | Passam a ser calculados por timestamp (relógio do sistema), não por contador `+1/s` |
| Notificação e vibração com o app fechado | Instalar `@notifee/react-native` (aprovado). A instalação acontece na Fase 2 |
| Botão "Começar Treino" em outro dia com treino em andamento | Modal de escolha: [Retomar X] / [Zerar e começar este] |
| Cronômetro do exercício com o treino pausado | Pausa junto com o treino |
| Execução | Duas fases (abaixo) |

## Fases

```
Fase 1 (paralelo, worktrees separadas)
 ├─ Agente FIX       → branch fix/bugs-academia        (bugs B1–B6)
 └─ Agente FEATURE A → branch feat/melhorias-academia-a (F1, F5, F6, F7, F8)
        │
        ▼
 Revisor → aprova ou devolve com pendências → merge em `development`: FIX primeiro, depois FEATURE A
        │
        ▼
Fase 2
 └─ Agente FEATURE B → branch feat/melhorias-academia-b (F2, F3, F4), criada a partir de `development` após a Fase 1
        │
        ▼
 Revisor → aprova ou devolve com pendências → merge em `development`
```

Por que em duas fases: as features do descanso (F2 minimizar, F3 vibração, F4 ícone) dependem da refatoração do timer de descanso feita no B1. Rodar tudo junto causaria conflito no `ActiveWorkoutScreen.tsx`.

## Divisão de arquivos na Fase 1 (para evitar conflito)

O `ActiveWorkoutScreen.tsx` é editado pelos dois agentes. Cada agente mexe apenas na sua região:

| Região / arquivo | Dono na Fase 1 |
|------------------|----------------|
| Ticker do treino no `workoutStore.ts` (`startTicker`, `pause`, `resume`, hidratação) | FIX |
| `startRest`, `closeRest`, `restSeconds`, modal de descanso | FIX |
| Header (`HeaderRow`, `TimerText`, `HeaderLeft/Center/Right`) | FIX |
| `LoginScreen`, telas de Auth | FIX |
| `HomeScreen`: botão "Começar Treino" do accordion | FIX |
| Accordion de exercício: `ExerciseHeader`, `Checkbox`, `toggleExpanded`, `toggleGroup` | FEATURE A |
| Modal de carga (`WeightModal`) | FEATURE A |
| Tabela nova, `workoutService.saveSession`, `finishWorkout` | FEATURE A |
| `android/.../res`, `ios/.../AppIcon` | FEATURE A |

Sobre o tipo `ActiveWorkout` (`src/types/workout.ts`), os dois agentes adicionam campos:
- FIX troca `elapsedSeconds` por campos de timestamp.
- FEATURE A adiciona os campos do cronômetro por exercício.

Os dois só **adicionam** campos e não removem os do outro. O conflito, se houver, é trivial.

Regras para os dois agentes:
- **Não** fazer refatorações amplas no `ActiveWorkoutScreen.tsx` fora da própria região.
- Extrair para hook ou componente novo só a lógica que é sua.

## Limitações de verificação

Os agentes não têm um celular. Estes critérios só podem ser validados por você num aparelho real:
- Timer em segundo plano e com a tela desligada.
- Teclado no login.
- Notificação.
- Animação.

O revisor valida o código, os testes unitários, `tsc`, `lint` e `test`. No fim de cada fase, ele entrega um **roteiro de teste manual**.

## Checklist do Revisor

Para cada branch entregue:

1. **Critérios de aceite**: conferir item por item contra o plano. Marcar ✅ / ❌ / ⚠️ (não verificável sem aparelho).
2. **Checagens automáticas**: `npx tsc --noEmit`, `npm run lint` e `npm test` sem erros novos.
3. **Convenções do CLAUDE.md**:
   - Styled-components em arquivo `.styles.ts`, sem `StyleSheet.create` e sem style inline novo.
   - Componente em pasta própria com `index.ts`.
   - `accessibilityLabel` em todo elemento interativo novo.
   - Strings de UI em PT-BR e código em inglês.
   - Sem `any`.
   - Erros do Supabase via `mapDatabaseError`.
   - Nenhum arquivo novo com mais de 200 linhas.
4. **Persistência**: nenhum dado do usuário é descartado em silêncio. Formatos antigos no AsyncStorage continuam carregando (migração).
5. **Docs**: `docs/telas/`, `docs/api/`, `docs/banco/`, `docs/funcionalidades/` (inclusive `persistencia-local.md` e `persistencia-supabase.md`) atualizados com datas absolutas.
6. **Escopo**: nada fora do plano. Nenhuma dependência instalada além do `@notifee/react-native` (Fase 2).
7. **Saída**: um relatório com aprovado / reprovado, as pendências com arquivo:linha e o roteiro de teste manual no celular.
