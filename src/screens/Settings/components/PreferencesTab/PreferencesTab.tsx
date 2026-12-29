import React from 'react';
import { useKeepAwakeStore } from '../../../../stores/keepAwakeStore';
import { useThemeStore } from '../../../../stores/themeStore';
import SettingSwitchRow from '../SettingSwitchRow';
import { Content, Section, SectionLabel, TabContent } from './PreferencesTab.styles';

/**
 * "Preferências" tab (2026-12-29): app options that used to live in the
 * Home profile menu (light mode and keep the screen on).
 */
const PreferencesTab: React.FC = () => {
    const themeMode = useThemeStore(state => state.mode);
    const toggleTheme = useThemeStore(state => state.toggleTheme);
    const keepAwakeEnabled = useKeepAwakeStore(state => state.enabled);
    const setKeepAwake = useKeepAwakeStore(state => state.setEnabled);

    return (
        <TabContent>
            <Content showsVerticalScrollIndicator={false}>
                <Section>
                    <SectionLabel>Aparência</SectionLabel>
                    <SettingSwitchRow
                        icon="weather-sunny"
                        label="Modo claro"
                        description="Desligado, o app usa o tema escuro."
                        value={themeMode === 'light'}
                        onValueChange={value => {
                            if (value !== (themeMode === 'light')) {
                                toggleTheme();
                            }
                        }}
                    />
                </Section>

                <Section>
                    <SectionLabel>Treino</SectionLabel>
                    <SettingSwitchRow
                        icon="lightbulb-on-outline"
                        label="Manter tela ativa"
                        description="A tela não apaga sozinha enquanto o app está aberto."
                        value={keepAwakeEnabled}
                        onValueChange={setKeepAwake}
                    />
                </Section>
            </Content>
        </TabContent>
    );
};

export default PreferencesTab;
