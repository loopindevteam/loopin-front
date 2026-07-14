import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { mapFirebaseAuthError } from '@/auth/authErrors';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  AppText,
  Button,
  Card,
  ErrorState,
  LoadingState,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
} from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

export default function LoginScreen() {
  const router = useRouter();
  const { status, errorMessage, signIn } = useMobileAuthSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (status === 'cliente') {
    return <Redirect href="/(cliente)/home" />;
  }

  if (status === 'checking') {
    return (
      <Screen>
        <LoadingState message="Restaurando sesión..." />
      </Screen>
    );
  }

  if (status === 'error' && errorMessage?.includes('EXPO_PUBLIC_FIREBASE')) {
    return (
      <Screen>
        <ErrorState message={errorMessage} />
      </Screen>
    );
  }

  const isSubmitting = status === 'validating';

  async function handleSubmit() {
    setSubmitError(null);
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      setSubmitError(mapFirebaseAuthError(error));
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <Stack gap="xl" justify="center" style={styles.root}>
          <ScreenHeader
            eyebrow="Loopin"
            title="Entrá a tu cuenta"
            description="Ingresá con tu cuenta cliente para continuar."
          />

          <Card elevated>
            <Stack gap="lg">
              <TextField
                label="Email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="tu@email.com"
                value={email}
                onChangeText={setEmail}
              />
              <TextField
                label="Contraseña"
                placeholder="••••••••"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              {submitError || errorMessage ? (
                <AppText variant="caption" style={styles.error}>
                  {submitError ?? errorMessage}
                </AppText>
              ) : null}

              <Button
                loading={isSubmitting}
                disabled={!email.trim() || !password}
                onPress={() => void handleSubmit()}
              >
                Ingresar
              </Button>
              <Button variant="secondary" onPress={() => router.push('/(auth)/register')}>
                Crear cuenta cliente
              </Button>
              <Button variant="secondary" onPress={() => router.push('/(auth)/forgot-password')}>
                Olvidé mi contraseña
              </Button>
            </Stack>
          </Card>
        </Stack>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
  root: {
    flex: 1,
    paddingBottom: spacing.xl,
  },
  error: {
    color: colors.danger,
  },
});
