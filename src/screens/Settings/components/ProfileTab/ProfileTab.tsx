import React, { useState } from 'react';
import Button from '../../../../components/Button';
import ChipSelect from '../../../../components/ChipSelect';
import Input from '../../../../components/Input';
import { useProfileStore } from '../../../../stores/profileStore';
import type { FitnessGoal, UserProfile } from '../../../../types/profile';
import SettingSwitchRow from '../SettingSwitchRow';
import {
  Content,
  ErrorText,
  Fields,
  Footer,
  Row,
  RowItem,
  Section,
  SectionLabel,
  SuccessText,
  TabContent,
} from './ProfileTab.styles';

const WEEKLY_GOAL_OPTIONS = [
  { value: '1', label: '1x' },
  { value: '2', label: '2x' },
  { value: '3', label: '3x' },
  { value: '4', label: '4x' },
  { value: '5', label: '5x' },
  { value: '6', label: '6x' },
  { value: '7', label: '7x' },
];

const FITNESS_GOAL_OPTIONS = [
  { value: 'hypertrophy', label: 'Hipertrofia' },
  { value: 'weight_loss', label: 'Emagrecimento' },
  { value: 'maintenance', label: 'Manter peso' },
  { value: 'wellness', label: 'Saúde e bem-estar' },
];

type ProfileForm = {
  firstName: string;
  lastName: string;
  birthDate: string;
  height: string;
  weight: string;
  weeklyGoal: string;
  fitnessGoals: string[];
};

const toForm = (profile: UserProfile | null): ProfileForm => ({
  firstName: profile?.firstName ?? '',
  lastName: profile?.lastName ?? '',
  birthDate: profile?.birthDate ?? '',
  height: profile?.heightCm?.toString() ?? '',
  weight: profile?.weightKg?.toString() ?? '',
  weeklyGoal: profile?.weeklyGoal?.toString() ?? '',
  fitnessGoals: profile?.fitnessGoals ?? [],
});

const formatBirthDate = (text: string): string => {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) {
    return digits;
  }
  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

/**
 * "Perfil" tab. Since 2026-12-29 the fields start locked: the "Editar
 * informações" switch unlocks them and enables "Salvar". Turning it off
 * discards unsaved changes; a successful save locks the fields again.
 */
const ProfileTab: React.FC = () => {
  const profile = useProfileStore((s) => s.profile);
  const updateProfile = useProfileStore((s) => s.updateProfile);
  const isLoading = useProfileStore((s) => s.isLoading);
  const error = useProfileStore((s) => s.error);

  const [form, setForm] = useState<ProfileForm>(() => toForm(profile));
  const [isEditing, setIsEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const setField = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleToggleEditing = (value: boolean) => {
    setIsEditing(value);
    if (!value) {
      setForm(toForm(profile));
    }
  };

  const isFormValid = Boolean(
    form.firstName.trim() &&
      form.lastName.trim() &&
      form.birthDate.length === 10 &&
      form.height.trim() &&
      form.weight.trim() &&
      form.weeklyGoal &&
      form.fitnessGoals.length > 0,
  );

  const handleSave = async () => {
    if (!isEditing || !isFormValid) {
      return;
    }
    const success = await updateProfile({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      birthDate: form.birthDate,
      heightCm: Number(form.height),
      weightKg: Number(form.weight),
      weeklyGoal: Number(form.weeklyGoal),
      fitnessGoals: form.fitnessGoals as FitnessGoal[],
    });
    if (success) {
      setIsEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <TabContent>
      <Content
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Section>
          <SettingSwitchRow
            icon="pencil-outline"
            label="Editar informações"
            description={isEditing ? undefined : 'Ligue para alterar seus dados.'}
            value={isEditing}
            onValueChange={handleToggleEditing}
          />
        </Section>

        <Fields
          $locked={!isEditing}
          pointerEvents={isEditing ? 'auto' : 'none'}
          accessibilityState={{ disabled: !isEditing }}
        >
          <Section>
            <Row>
              <RowItem>
                <Input
                  label="Nome"
                  value={form.firstName}
                  onChangeText={(text) => setField('firstName', text)}
                  placeholder="Seu nome"
                  autoCapitalize="words"
                  editable={isEditing}
                />
              </RowItem>
              <RowItem>
                <Input
                  label="Sobrenome"
                  value={form.lastName}
                  onChangeText={(text) => setField('lastName', text)}
                  placeholder="Seu sobrenome"
                  autoCapitalize="words"
                  editable={isEditing}
                />
              </RowItem>
            </Row>
          </Section>

          <Section>
            <Input
              label="Data de nascimento"
              value={form.birthDate}
              onChangeText={(text) => setField('birthDate', formatBirthDate(text))}
              placeholder="DD/MM/AAAA"
              keyboardType="number-pad"
              maxLength={10}
              editable={isEditing}
            />
          </Section>

          <Section>
            <Row>
              <RowItem>
                <Input
                  label="Altura (cm)"
                  value={form.height}
                  onChangeText={(text) => setField('height', text)}
                  placeholder="175"
                  keyboardType="number-pad"
                  maxLength={3}
                  editable={isEditing}
                />
              </RowItem>
              <RowItem>
                <Input
                  label="Peso (kg)"
                  value={form.weight}
                  onChangeText={(text) => setField('weight', text)}
                  placeholder="75"
                  keyboardType="decimal-pad"
                  maxLength={5}
                  editable={isEditing}
                />
              </RowItem>
            </Row>
          </Section>

          <Section>
            <SectionLabel>Quantas vezes pretende treinar por semana?</SectionLabel>
            <ChipSelect
              items={WEEKLY_GOAL_OPTIONS}
              selected={form.weeklyGoal}
              onSelect={(value) => setField('weeklyGoal', value)}
            />
          </Section>

          <Section>
            <SectionLabel>Qual seu objetivo?</SectionLabel>
            <ChipSelect
              items={FITNESS_GOAL_OPTIONS}
              multiple
              selected={form.fitnessGoals}
              onSelect={(values) => setField('fitnessGoals', values)}
            />
          </Section>
        </Fields>

        {error && <ErrorText>{error}</ErrorText>}
        {saved && <SuccessText>Perfil atualizado!</SuccessText>}
      </Content>

      <Footer>
        <Button
          title="Salvar"
          onPress={handleSave}
          disabled={!isEditing || !isFormValid}
          isLoading={isLoading}
        />
      </Footer>
    </TabContent>
  );
};

export default ProfileTab;
