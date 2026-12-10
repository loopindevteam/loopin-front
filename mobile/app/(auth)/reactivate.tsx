// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-06, C-08).
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { mapFirebaseAuthError } from '@/auth/authErrors';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AuthLayout, AuthLink, AuthMessage, PasswordField, SocialSignInButton } from '@/components/auth';
import { hasMeaningfulPassword } from '@/components/auth/authInput';
import { Button, LoadingState, Screen } from '@/components/ui';
import { useNetworkStatus } from '@/network';

export default function ReactivateScreen() {
  const router = useRouter();
  const {
    status,
    errorMessage,
    signOut,
    reactivateAccount,
    canReactivateWithPassword,
    canReactivateWithGoogle,
  } = useMobileAuthSession();
  const network = useNetworkStatus();
  const [password, setPassword] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (status === 'cliente') {
    return <Redirect href="/(cliente)/(tabs)/home" />;
  }

  if (status === 'signed_out') {
    return <Redirect href="/(auth)/login" />;
  }

  if (status === 'checking' || status === 'validating') {
    return (
      <Screen>
        <LoadingState message="Validando acceso..." />
      </Screen>
    );
  }

  if (status !== 'inactive') {
    return <Redirect href="/(auth)/login" />;
  }

  const canSubmitPassword =
    canReactivateWithPassword && hasMeaningfulPassword(password);

  async function handleReactivateWithPassword() {
    setSubmitError(null);
    if (!canSubmitPassword) {
      setSubmitError('Ingresá tu contraseña para confirmar.');
      return;
    }
    setIsSubmitting(true);
    try {
      const outcome = await reactivateAccount({ password, method: 'password' });
      if (outcome === 'cliente') {
        router.replace('/(cliente)/(tabs)/home');
        return;
      }
      if (outcome === 'inactive') {
        setSubmitError(
          errorMessage || 'No pudimos reactivar la cuenta. Intentá de nuevo.'
        );
      }
    } catch (error) {
      setSubmitError(mapFirebaseAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleReactivateWithGoogle() {
    setSubmitError(null);
    if (!network.isOnline) {
      setSubmitError('Necesitás conexión para continuar con Google.');
      return;
    }
    setIsSubmitting(true);
    try {
      const outcome = await reactivateAccount({ method: 'google' });
      if (outcome === 'cliente') {
        router.replace('/(cliente)/(tabs)/home');
        return;
      }
      if (outcome === 'inactive') {
        setSubmitError(
          errorMessage || 'No pudimos reactivar la cuenta. Intentá de nuevo.'
        );
      }
    } catch (error) {
      setSubmitError(mapFirebaseAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Cuenta desactivada"
      subtitle="Tu cuenta está dada de baja. Podés reactivarla y recuperar tu perfil, tarjetas y cupones."
      footer={
        <AuthLink
          label="Volver al login"
          onPress={() => {
            void signOut().then(() => router.replace('/(auth)/login'));
          }}
        />
      }
    >
      <AuthMessage tone="warning">
        {errorMessage ||
          'Tu cuenta está desactivada. ¿Querés reactivarla?'}
      </AuthMessage>

      {canReactivateWithGoogle ? (
        <SocialSignInButton
          disabled={!network.isOnline || isSubmitting}
          loading={isSubmitting && !canReactivateWithPassword}
          onPress={() => void handleReactivateWithGoogle()}
        />
      ) : null}

      {canReactivateWithPassword ? (
        <>
          <PasswordField
            placeholder="Tu contraseña"
            returnKeyType="go"
            textContentType="password"
            autoComplete="password"
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={() => {
              if (canSubmitPassword && !isSubmitting) {
                void handleReactivateWithPassword();
              }
            }}
          />
          <Button
            disabled={!canSubmitPassword || isSubmitting}
            loading={isSubmitting}
            onPress={() => void handleReactivateWithPassword()}
          >
            Reactivar cuenta
          </Button>
        </>
      ) : null}

      {!canReactivateWithPassword && !canReactivateWithGoogle ? (
        <Button
          disabled={isSubmitting}
          loading={isSubmitting}
          onPress={() => void handleReactivateWithGoogle()}
        >
          Reactivar cuenta
        </Button>
      ) : null}

      {submitError ? <AuthMessage>{submitError}</AuthMessage> : null}
    </AuthLayout>
  );
}
