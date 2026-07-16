import { Redirect, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';
import { mapFirebaseAuthError } from '@/auth/authErrors';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AuthLayout, AuthLink, AuthMessage, PasswordField, SocialSignInButton } from '@/components/auth';
import { hasMeaningfulPassword, normalizeEmailInput } from '@/components/auth/authInput';
import {
  AppText,
  Button,
  ErrorState,
  TextField,
} from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

export default function LoginScreen() {
  const router = useRouter();
  const passwordRef = useRef<TextInput>(null);
  const { status, errorMessage, showBrandLoader, signIn } = useMobileAuthSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [authWarning, setAuthWarning] = useState<string | null>(null);

  if (status === 'cliente') {
    return <Redirect href="/(cliente)/(tabs)/home" />;
  }

  // Brand overlay cubre cold start y login; no duplicar spinner.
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
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      setSubmitError(mapFirebaseAuthError(error));
    }
  }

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
        onPress={() => {
          setSubmitError(null);
          setAuthWarning('El inicio con Google necesita configurar OAuth para Android y iOS.');
        }}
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
          if (canSubmit) {
            void handleSubmit();
          }
        }}
      />

      <AuthLink label="Olvidé mi contraseña" onPress={() => router.push('/(auth)/forgot-password')} />

      {authWarning ? <AuthMessage tone="warning">{authWarning}</AuthMessage> : null}
      {submitError || errorMessage ? <AuthMessage>{submitError ?? errorMessage ?? ''}</AuthMessage> : null}

      <Button disabled={!canSubmit} onPress={() => void handleSubmit()}>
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
