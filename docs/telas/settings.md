# Tela: Configurações

**Arquivo:** `src/screens/Settings/SettingsScreen/SettingsScreen.tsx`
**Data:** 2026-04-12

## O que o usuário faz

Edita seu perfil, troca sua senha e ajusta preferências do app. A tela tem um side menu à esquerda com três abas: Perfil (padrão), Senha e Preferências (desde 2026-12-29).

### Aba Perfil
Exibe todos os campos do onboarding preenchidos com os dados atuais. O usuário pode editar nome, sobrenome, data de nascimento, altura, peso, objetivo semanal e objetivos fitness. Botão "Salvar" fixo no rodapé.

### Aba Senha
Campos para senha atual, nova senha e confirmação. Valida senha mínima de 6 caracteres e confirmação em tempo real. Botão "Alterar senha" fixo no rodapé.

## Dados e integrações

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `useProfileStore.profile` | Store | Carrega dados atuais do perfil |
| `useProfileStore.updateProfile` | Store | Salva alterações no perfil |
| `useAuthStore.changePassword` | Store | Altera senha via Supabase Auth |
| `authService.changePassword` | Service | Verifica senha atual e atualiza |

## Componentes usados

- `Input` — campos de texto e senha
- `ChipSelect` — objetivo semanal (single) e objetivos fitness (multi)
- `Button` — "Salvar" e "Alterar senha"

## Navegação

- **Vem de:** HomeScreen (menu do perfil → "Configurações"; até 2026-12-29 o item se chamava "Editar perfil")
- **Vai para:** HomeScreen (botão voltar)

## Atualização 2026-12-23 — teclado (B1)

- Todo o conteúdo fica dentro de um `KeyboardArea` (`KeyboardAvoidingView`, `behavior="padding"`), primeiro filho do `Container`. Nas abas Perfil e Senha, o `ScrollView` encolhe acima do teclado e o botão do rodapé sobe junto.

## Atualização 2026-12-29 — abas em componentes, Preferências e edição travada

- Cada aba virou um componente em `src/screens/Settings/components/`: `ProfileTab`, `PasswordTab`, `PreferencesTab`. A `SettingsScreen` só monta o topo e o side menu (`accessibilityRole="tab"`). Estilos comuns das abas em `src/screens/Settings/settingsTabStyles.ts`. Side menu passou de 100 para 120px por causa de "Preferências".
- **Perfil:** começa travado. O switch **"Editar informações"** (com a dica "Ligue para alterar seus dados.") libera os campos; desligado, os campos ficam esmaecidos e sem toque (`pointerEvents="none"`, `editable={false}`) e **"Salvar" fica desativado**. Desligar o switch descarta o que não foi salvo (volta aos dados do perfil). Salvar com sucesso trava de novo.
- **Preferências** (nova): seção "Aparência" com o switch **Modo claro** (`useThemeStore.toggleTheme`) e seção "Treino" com **Manter tela ativa** (`useKeepAwakeStore.setEnabled`). Os dois saíram do menu do perfil da Home. Persistência igual à de antes (AsyncStorage, ver [tema](../funcionalidades/tema-dark-light.md) e [manter tela ativa](../funcionalidades/manter-tela-ativa.md)).
- `SettingSwitchRow` (`src/screens/Settings/components/SettingSwitchRow/`): linha com ícone, título, dica opcional e `Switch`, usada nas três opções.

| Recurso | Tipo | Descrição |
|---------|------|-----------|
| `useThemeStore.mode` / `toggleTheme` | Store | Modo claro na aba Preferências |
| `useKeepAwakeStore.enabled` / `setEnabled` | Store | Manter tela ativa na aba Preferências |
