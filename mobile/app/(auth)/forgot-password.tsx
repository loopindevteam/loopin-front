// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-02, C-06).
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { mapPasswordResetError } from '@/auth/authErrors';
import { sendFirebasePasswordReset } from '@/auth/authService';
import { AuthLayout, AuthLink, AuthMessage } from '@/components/auth';
import { normalizeEmailInput } from '@/components/auth/authInput';
import { AppText, Button, TextField } from '@/components/ui';
import { goBackOrReplace } from '@/navigation/goBackOrReplace';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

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
    <AuthLayout
      title="Recuperar contraseña"
      subtitle="Ingresá tu email y te enviaremos las instrucciones."
      footer={
        <AuthLink
          label="Volver a iniciar sesión"
          onPress={() => goBackOrReplace(router, '/(auth)/login')}
        />
      }
    >
              {errorMessage ? <AuthMessage>{errorMessage}</AuthMessage> : null}
              <TextField
                label="Email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="tu@email.com"
                returnKeyType="send"
                textContentType="emailAddress"
                autoComplete="email"
                value={email}
                onChangeText={(value) => {
                  setEmail(normalizeEmailInput(value));
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                onSubmitEditing={() => {
                  if (email.trim() && !isSubmitting) {
                    void handleSubmit();
                  }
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
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  success: {
    color: colors.success,
  },
});
