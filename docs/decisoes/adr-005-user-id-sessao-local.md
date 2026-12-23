# ADR-005: `user_id` lido da sessão local (`getSession`) nos services

**Data:** 2026-12-23
**Status:** Aceito

## Contexto

No teste na academia de 2026-12-23, salvar o treino na tela de avaliação demorou muito (B4). O `workoutService.saveSession` fazia 6 idas e voltas em série, e a primeira era `supabase.auth.getUser()`: uma chamada ao servidor de Auth só para descobrir o id do usuário. O mesmo `getUserId()` era usado em todas as operações de planos.

## Decisão

`getUserId()` em `src/services/workoutService.ts` passa a usar `supabase.auth.getSession()`, que lê a sessão persistida localmente (AsyncStorage). A chamada só vai à rede quando o access token expirou e o supabase-js precisa fazer o refresh, o que aconteceria de qualquer forma na primeira query.

## Por que é seguro

- O `user_id` só serve para montar o payload e filtrar (`eq('user_id', …)`). Quem decide o acesso é o **RLS**: `auth.uid() = user_id` em `workout_sessions` e `workout_plans`, e `exists(... user_id = auth.uid())` nas tabelas filhas. O `auth.uid()` vem do JWT assinado enviado em cada request, não do valor que o app manda.
- Um `user_id` errado (sessão local adulterada) é barrado pelo banco com `42501`, mapeado por `mapDatabaseError` para "Você não tem permissão para esta ação".
- A recomendação do Supabase de não confiar em `getSession()` vale para **servidores** que recebem cookies do cliente. Aqui o código roda no próprio dispositivo do usuário.

## Consequências

- Uma ida e volta a menos em toda operação de `workoutService` (no `saveSession`, o caminho feliz passa de 6 para 2 idas e voltas, junto com os inserts em paralelo e o fim do re-fetch).
- Usuário removido no servidor com sessão local ainda válida: o `getUserId()` passa, mas as queries falham no RLS/JWT. Antes, falhava um passo antes. O erro mostrado continua amigável.
- Ver [workoutService](../api/workout-service.md).
