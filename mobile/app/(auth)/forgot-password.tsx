import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { mapPasswordResetError } from '@/auth/authErrors';
import { sendFirebasePasswordReset } from '@/auth/authService';
import {
  AppText,
  Button,
  Card,
  ErrorState,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
} from '@/components/ui';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const network = useNetworkStatus();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit() {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email.trim()) {
      setErrorMessage('Ingresá tu email.');
      return;
    }

    if (network.isOffline) {
      setErrorMessage('Necesitás conexión para recuperar tu contraseña.');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendFirebasePasswordReset(email);
      setSuccessMessage('Si el email existe en Loopin, vas a recibir instrucciones para recuperar tu cuenta.');
    } catch (error) {
      const message = mapPasswordResetError(error);
      if (message.startsWith('Si el email existe')) {
        setSuccessMessage(message);
      } else {
        setErrorMessage(message);
      }
    } finally {
      setIsSubmitting(false);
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
            eyebrow="Acceso"
            title="Recuperar contraseña"
            description="Te enviamos un correo de recuperación usando Firebase Auth."
          />

          {errorMessage ? (
            <ErrorState title="No pudimos enviar el correo" message={errorMessage} />
          ) : null}

          <Card elevated>
            <Stack gap="lg">
              <TextField
                label="Email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="tu@email.com"
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
              />

              {successMessage ? <AppText style={styles.success}>{successMessage}</AppText> : null}

              <Button
                loading={isSubmitting}
                disabled={!email.trim()}
                onPress={() => void handleSubmit()}
              >
                Enviar recuperación
              </Button>
              <Button variant="secondary" onPress={() => router.replace('/(auth)/login')}>
                Volver a login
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
  success: {
    color: colors.success,
  },
});
