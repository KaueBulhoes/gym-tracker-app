Avalie um plano de treino colado pelo usuário e entregue um relatório no chat com nota, análise por dia e sugestões concretas.

Entrada: $ARGUMENTS (o plano em texto). Se vier vazio, peça para o usuário colar o plano (dias, exercícios, séries, reps, descanso, RIR/RPE se houver).

## Base de conhecimento

Antes de avaliar, leia as seções relevantes de:

- `docs/conhecimento-treino/divisoes-e-programacao.md` — divisões (Full Body, UL, PPL, PPL+UL, ABC…ABCDE, Arnold, PHUL, PHAT), árvore de decisão, volume, frequência, limite por sessão, esforço, descanso, progressão, deload, **checklist objetivo** e **erros comuns**
- `docs/conhecimento-treino/anatomia-por-grupo.md` — sub-regiões de cada grupo, o que enfatiza cada porção, **tabela-resumo de cobertura** e **regras rápidas**

Use os números e critérios desses arquivos (não os de memória). Ao justificar uma sugestão, cite o nível de evidência indicado no arquivo (Forte/Moderada/Fraca/Opinião). Evidência só de EMG → linguagem de "pode ajudar", nunca "obrigatório".

## Passo 1: Coletar contexto

Confira se o texto informa:

- **Objetivo** — hipertrofia, força, emagrecimento/condicionamento, saúde geral
- **Nível** — iniciante (< 1 ano), intermediário (1–3 anos), avançado (> 3 anos)
- **Dias por semana** e **tempo por sessão**
- **Restrições** — lesões, equipamentos indisponíveis
- **Prioridades** (opcional) — grupos que quer enfatizar

Se objetivo, nível ou dias faltarem, **pergunte antes de avaliar** (uma pergunta só, com todos os itens faltantes). Não assuma valores.

## Passo 2: Normalizar o plano

Monte internamente uma tabela: dia, exercício, séries, reps, RIR/RPE, descanso, progressão.

Para cada exercício, identifique o alvo principal **e a sub-região**, usando a tabela-resumo da base de anatomia. Se um exercício for ambíguo ou desconhecido, diga qual interpretação usou.

Conte volume **fracionado**: 1 série para o alvo principal, 0,5 para os secundários (convenções na seção "Como contar séries diretas e indiretas").

## Passo 3: Avaliar

### 3.1 Divisão
Identifique a divisão (ou diga que é personalizada). Compare com a árvore de decisão: é compatível com os dias disponíveis, nível e objetivo? Qual frequência por grupo ela produz? Lembre: com volume igual, a divisão importa menos que volume, esforço e frequência — avalie o que ela **produz**, não o rótulo.

### 3.2 Cobertura de sub-regiões (por dia e na semana)
Para cada dia, cheque se os grupos treinados têm suas sub-regiões cobertas pela tabela-resumo. Aplique as regras rápidas, principalmente:
- Agachamento/leg press **não** cobre reto femoral nem posterior de coxa → precisa de extensora e de flexora + stiff/RDL
- Tríceps sem exercício acima da cabeça → cabeça longa sub-trabalhada
- Panturrilha só sentada → gastrocnêmio descoberto
- Costas só com puxada vertical (sem remada de cotovelo aberto), ou peito sem inclinado
- Ombro só anterior (lateral/posterior ausentes)
- Variações de pegada na puxada **não** contam como regiões novas

### 3.3 Volume semanal por grupo (fracionado)
Compare com as faixas da base (hipertrofia): < 10 abaixo do mínimo de referência (iniciantes toleram menos), 10–20 faixa segura, 20–30 plausível para intermediário/avançado, > 30 sem benefício detectável. Ajuste por nível: iniciante 6–10, intermediário 10–16, avançado 12–20+. Para força, olhe frequência e séries pesadas no levantamento-alvo.

### 3.4 Volume por sessão
Alerta se um grupo passar de ~11–12 séries fracionadas numa única sessão — séries extras provavelmente desperdiçadas; sugira redistribuir em outro dia.

### 3.5 Frequência e recuperação
- Grandes grupos ≥ 2x/semana (aviso, não reprovação, se 1x com volume adequado)
- Mesmo grupo pesado em dias consecutivos; braços em dias seguidos via compostos; pernas pesadas seguidas
- Duração estimada da sessão vs tempo disponível

### 3.6 Equilíbrio
Empurrar x puxar (~1:1), quadríceps x posterior, bíceps x tríceps — **com volume fracionado**, incluindo o indireto (ex.: deltoide anterior somado de supinos e desenvolvimentos).

### 3.7 Esforço, reps e descanso
- RIR/RPE definido? Alerta se tudo longe da falha (≥ 4 RIR) ou tudo até a falha em compostos pesados
- Faixa de reps coerente com o objetivo
- Descanso ≥ 60 s em geral, 90 s–3 min em compostos, 3–5 min em compostos de força

### 3.8 Ordem, seleção e progressão
- Prioridades e compostos no início; redundância (ex.: 3 variações de supino reto)
- Preferência por exercícios com carga na posição alongada quando houver evidência
- Progressão prevista (faixa de reps + regra, carga + RIR, linear/ondulatória). Se faltar, sugira dupla progressão
- Deload ou critério de autorregulação a cada ~4–8 semanas (intermediário/avançado)

## Passo 4: Relatório

Responda no chat neste formato:

```
## Avaliação do plano — Nota X/10

**Contexto:** objetivo, nível, dias/semana, tempo por sessão
**Divisão:** nome — frequência por grupo — compatível? (sim/parcial/não, e por quê)

### Resumo
2–3 frases com o diagnóstico geral.

### Análise por dia
#### Dia A — <nome>
- ✅ o que está bom
- ⚠️ sub-regiões faltando / volume por sessão alto / outros problemas
...

### Volume semanal por grupo (fracionado)
| Grupo | Séries/semana | Máx. numa sessão | Freq. | Faixa | Status |
|---|---|---|---|---|---|

### Cobertura de sub-regiões na semana
| Grupo | Sub-região | Coberta por | Status |
|---|---|---|---|

### Equilíbrio
- Empurrar x puxar: X x Y
- Quadríceps x posterior: X x Y
- Bíceps x tríceps: X x Y

### Esforço, recuperação e progressão
- ...

### Sugestões (por prioridade)
1. Ação concreta + motivo + nível de evidência
   (ex: "Dia B: adicionar tríceps francês 3x10–12 @1–2 RIR — cabeça longa sem estímulo acima da cabeça [Moderada a forte]")
2. ...
```

### Critério da nota
- 9–10: divisão compatível, sub-regiões cobertas, volume na faixa sem estourar por sessão, equilibrado, esforço e progressão definidos
- 7–8: problemas pontuais (uma sub-região faltando, um grupo fora da faixa, esforço indefinido)
- 5–6: vários grupos fora da faixa, desequilíbrio claro ou divisão incompatível com a rotina
- < 5: lacunas grandes (grupos inteiros ausentes, recuperação comprometida)

## Regras
- Português brasileiro, tom direto e prático
- Sugestões sempre concretas: exercício, séries, reps, RIR e em qual dia
- Não reescreva o plano inteiro — só ajustes (a menos que o usuário peça)
- Respeite lesões/restrições e equipamentos informados
- Quando as fontes divergem (ex.: scott vs inclinada, sóleo em pé vs sentado), diga isso em vez de afirmar uma regra
- Não dê conselho médico; em caso de dor ou lesão, recomende um profissional
