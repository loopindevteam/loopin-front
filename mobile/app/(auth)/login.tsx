import { Redirect, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';
import {
  isEmailNotVerifiedReason,
  isIncompleteClienteOnboardingReason,
} from '@loopin/auth-core';
import { mapFirebaseAuthError } from '@/auth/authErrors';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { REACTIVATE_HREF } from '@/auth/routes';
import { AuthLayout, AuthLink, AuthMessage, PasswordField, SocialSignInButton } from '@/components/auth';
import { hasMeaningfulPassword, normalizeEmailInput } from '@/components/auth/authInput';
import {
  AppText,
  Button,
  ErrorState,
  TextField,
} from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';
import { useNetworkStatus } from '@/network';

export default function LoginScreen() {
  const router = useRouter();
  const passwordRef = useRef<TextInput>(null);
  const { status, errorMessage, showBrandLoader, signIn, signInGoogle } = useMobileAuthSession();
  const network = useNetworkStatus();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [authWarning, setAuthWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  if (status === 'cliente') {
    if (showBrandLoader) {
      return <View style={styles.blank} />;
    }
    return <Redirect href="/(cliente)/(tabs)/home" />;
  }

  if (status === 'needs_tyc') {
    return <Redirect href="/(auth)/terminos" />;
  }

  if (status === 'inactive') {
    return <Redirect href={REACTIVATE_HREF} />;
  }

  if (status === 'forbidden' && isIncompleteClienteOnboardingReason(errorMessage)) {
    return <Redirect href="/(auth)/register?resume=profile" />;
  }

  if (status === 'forbidden' && isEmailNotVerifiedReason(errorMessage)) {
    return <Redirect href="/(auth)/register?resume=verify" />;
  }

  if (status === 'checking' || (showBrandLoader && status === 'validating')) {
    return <View style={styles.blank} />;
  }

  if (status === 'error' && errorMessage?.includes('EXPO_PUBLIC_FIREBASE')) {
    return (
      <AuthLayout title="No pudimos iniciar" subtitle="Revisá la configuración de la aplicación.">
        <ErrorState message={errorMessage} />
      </AuthLayout>
    );
  }

  const canSubmit = Boolean(email.trim() && hasMeaningfulPassword(password));

  async function handleSubmit() {
    setSubmitError(null);
    setAuthWarning(null);
    if (!canSubmit) {
      setSubmitError('Ingresá un email y una contraseña válidos.');
      return;
    }
    setIsSubmitting(true);
    try {
      const outcome = await signIn(email.trim(), password);
      if (outcome === 'onboarding') {
        router.replace('/(auth)/register?resume=profile');
        return;
      }
      if (outcome === 'verify_email') {
        router.replace('/(auth)/register?resume=verify');
        return;
      }
      if (outcome === 'inactive') {
        router.replace(REACTIVATE_HREF);
        return;
      }
      if (outcome === 'needs_tyc') {
        router.replace('/(auth)/terminos');
        return;
      }
      if (outcome === 'forbidden') {
        router.replace('/(auth)/forbidden');
        return;
      }
      if (outcome === 'error') {
        setSubmitError('No pudimos validar tu acceso. Intentá de nuevo.');
      }
    } catch (error) {
      setSubmitError(mapFirebaseAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSubmit() {
    setSubmitError(null);
    setAuthWarning(null);
    if (!network.isOnline) {
      setSubmitError('Necesitás conexión para continuar con Google.');
      return;
    }
    setIsGoogleSubmitting(true);
    try {
      const outcome = await signInGoogle();
      if (outcome === 'onboarding') {
        router.replace('/(auth)/register?resume=profile');
        return;
      }
      if (outcome === 'verify_email') {
        router.replace('/(auth)/register?resume=verify');
        return;
      }
      if (outcome === 'inactive') {
        router.replace(REACTIVATE_HREF);
        return;
      }
      if (outcome === 'needs_tyc') {
        router.replace('/(auth)/terminos');
        return;
      }
      if (outcome === 'forbidden') {
        router.replace('/(auth)/forbidden');
        return;
      }
      if (outcome === 'error') {
        setSubmitError('No pudimos validar tu acceso con Google.');
      }
    } catch (error) {
      setSubmitError(mapFirebaseAuthError(error));
    } finally {
      setIsGoogleSubmitting(false);
    }
  }

  const displayError =
    submitError ??
    (status === 'forbidden' || isIncompleteClienteOnboardingReason(errorMessage)
      ? null
      : errorMessage);

  return (
    <AuthLayout
      title="¡Bienvenido de vuelta!"
      subtitle="¡Te extrañamos! Por favor ingresá tus datos."
      footer={
        <AuthLink
          prefix="¿No tenés cuenta?"
          label="Registrate"
          onPress={() => router.push('/(auth)/register')}
        />
      }
    >
      <SocialSignInButton
        disabled={!network.isOnline || isSubmitting || isGoogleSubmitting}
        loading={isGoogleSubmitting}
        onPress={() => void handleGoogleSubmit()}
      />

      <View style={styles.dividerRow}>
        <View style={styles.divider} />
        <AppText variant="caption" muted>
          o continuá con email
        </AppText>
        <View style={styles.divider} />
      </View>

      <TextField
        label="Email"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        placeholder="tu@email.com"
        returnKeyType="next"
        blurOnSubmit={false}
        textContentType="emailAddress"
        autoComplete="email"
        value={email}
        onChangeText={(value) => setEmail(normalizeEmailInput(value))}
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <PasswordField
        ref={passwordRef}
        placeholder="••••••••"
        returnKeyType="go"
        textContentType="password"
        autoComplete="password"
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={() => {
          if (canSubmit && !isSubmitting) {
            void handleSubmit();
          }
        }}
      />

      <AuthLink label="Olvidé mi contraseña" onPress={() => router.push('/(auth)/forgot-password')} />

      {authWarning ? <AuthMessage tone="warning">{authWarning}</AuthMessage> : null}
      {displayError ? <AuthMessage>{displayError}</AuthMessage> : null}

      <Button disabled={!canSubmit || isSubmitting} loading={isSubmitting} onPress={() => void handleSubmit()}>
        Iniciar sesión
      </Button>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  blank: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  dividerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  divider: {
    backgroundColor: colors.border,
    flex: 1,
    height: 1,
  },
});
