import React, { useEffect, useState } from 'react';
import Button from '../../../../components/Button';
import Input from '../../../../components/Input';
import { useAuthStore } from '../../../../stores/authStore';
import {
  Content,
  ErrorText,
  Footer,
  Section,
  SuccessText,
  TabContent,
} from './PasswordTab.styles';

const PasswordTab: React.FC = () => {
  const { changePassword, isLoading, error, clearError } = useAuthStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  const passwordMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const isFormValid =
    currentPassword.trim() &&
    newPassword.length >= 6 &&
    newPassword === confirmPassword;

  const handleChangePassword = async () => {
    if (!isFormValid) {
      return;
    }
    const ok = await changePassword(currentPassword, newPassword);
    if (ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <TabContent>
      <Content
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Section>
          <Input
            label="Senha atual"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Digite sua senha atual"
            secureTextEntry
            autoCapitalize="none"
          />
        </Section>

        <Section>
          <Input
            label="Nova senha"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Mínimo 6 caracteres"
            secureTextEntry
            autoCapitalize="none"
          />
        </Section>

        <Section>
          <Input
            label="Confirmar nova senha"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Repita a nova senha"
            secureTextEntry
            autoCapitalize="none"
            error={passwordMismatch ? 'As senhas não coincidem' : undefined}
          />
        </Section>

        {error && <ErrorText>{error}</ErrorText>}
        {success && <SuccessText>Senha alterada com sucesso!</SuccessText>}
      </Content>

      <Footer>
        <Button
          title="Alterar senha"
          onPress={handleChangePassword}
          isLoading={isLoading}
          disabled={!isFormValid}
        />
      </Footer>
    </TabContent>
  );
};

export default PasswordTab;
