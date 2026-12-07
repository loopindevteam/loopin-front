import { firebaseAuthErrorMessage } from '@loopin/auth-core';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors, spacing } from '@/theme/tokens';

export default function LoginScreen() {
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
      await signIn(email, password);
    } catch (error) {
      // Errores de Firebase por código: nunca el texto en inglés del SDK.
      setSubmitError(firebaseAuthErrorMessage(error, 'login'));
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <AppText variant="title">Loopin</AppText>
        <AppText muted>Ingresá con tu cuenta cliente para continuar.</AppText>

        <View style={styles.form}>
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
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  form: {
    gap: spacing.lg,
  },
  error: {
    color: colors.danger,
  },
});
