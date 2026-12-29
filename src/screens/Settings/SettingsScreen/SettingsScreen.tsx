import React, { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'styled-components/native';
import type { SettingsScreenProps } from '../../../navigation/types';
import PasswordTab from '../components/PasswordTab';
import PreferencesTab from '../components/PreferencesTab';
import ProfileTab from '../components/ProfileTab';
import {
  BackButton,
  Body,
  Container,
  KeyboardArea,
  SideMenu,
  SideMenuItem,
  SideMenuText,
  TopBar,
  TopBarTitle,
} from './SettingsScreen.styles';

type Tab = 'profile' | 'password' | 'preferences';

const TABS: { key: Tab; label: string }[] = [
  { key: 'profile', label: 'Perfil' },
  { key: 'password', label: 'Senha' },
  { key: 'preferences', label: 'Preferências' },
];

const TAB_CONTENT: Record<Tab, React.FC> = {
  profile: ProfileTab,
  password: PasswordTab,
  preferences: PreferencesTab,
};

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const ActiveTab = TAB_CONTENT[activeTab];

  return (
    <Container>
      <KeyboardArea>
        <TopBar $topInset={insets.top}>
          <BackButton
            onPress={() => navigation.goBack()}
            accessibilityLabel="Voltar"
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.onSecondary} />
          </BackButton>
          <TopBarTitle>Configurações</TopBarTitle>
        </TopBar>

        <Body>
          <SideMenu>
            {TABS.map(tab => (
              <SideMenuItem
                key={tab.key}
                $active={activeTab === tab.key}
                onPress={() => setActiveTab(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: activeTab === tab.key }}
                accessibilityLabel={`Aba ${tab.label}`}
              >
                <SideMenuText $active={activeTab === tab.key}>{tab.label}</SideMenuText>
              </SideMenuItem>
            ))}
          </SideMenu>

          <ActiveTab />
        </Body>
      </KeyboardArea>
    </Container>
  );
};

export default SettingsScreen;
