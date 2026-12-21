import React, { useEffect, useState } from 'react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import KeyboardAwareScreen from '../../../components/KeyboardAwareScreen';
import type { LoginScreenProps } from '../../../navigation/types';
import { useAuthStore } from '../../../stores/authStore';
import {
  Header,
  Title,
  Subtitle,
  Form,
  ForgotPasswordButton,
  ForgotPasswordText,
  ErrorText,
} from './LoginScreen.styles';

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { signIn, isLoading, error, clearError } = useAuthStore();

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      return;
    }
    signIn(email.trim(), password);
  };

  return (
    <KeyboardAwareScreen>
      <Header>
        <Title>Gym Tracker</Title>
        <Subtitle>Acompanhe seus treinos e evolua</Subtitle>
      </Header>

      <Form>
        <Input
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          placeholder="seu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Input
          label="Senha"
          value={password}
          onChangeText={setPassword}
          placeholder="Sua senha"
          secureTextEntry
          autoCapitalize="none"
        />

        <ForgotPasswordButton
          onPress={() => navigation.navigate('RecoverPassword')}
          accessibilityLabel="Recuperar senha"
        >
          <ForgotPasswordText>Esqueceu sua senha?</ForgotPasswordText>
        </ForgotPasswordButton>

        {error && <ErrorText>{error}</ErrorText>}

        <Button
          title="Entrar"
          onPress={handleLogin}
          isLoading={isLoading}
          disabled={!email.trim() || !password.trim()}
        />

        <Button
          title="Criar conta"
          onPress={() => navigation.navigate('Register')}
          variant="outline"
        />
      </Form>
    </KeyboardAwareScreen>
  );
};

export default LoginScreen;
