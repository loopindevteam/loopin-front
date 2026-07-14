import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useClienteApi } from '@/api/useClienteApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  createFirebaseEmailAccount,
  getCurrentFirebaseUser,
  reloadFirebaseUser,
  sendFirebaseEmailVerification,
} from '@/auth/authService';
import {
  AppText,
  Button,
  Card,
  Divider,
  ErrorState,
  LoadingState,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
} from '@/components/ui';
import {
  buildClienteRegisterRequest,
  initialClienteRegisterValues,
  mapFirebaseRegisterError,
  validateClienteRegisterForm,
  type MobileClienteRegisterFieldErrors,
  type MobileClienteRegisterFormValues,
} from '@/features/register/clienteRegisterForm';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

type RegisterStep = 'account' | 'profile' | 'verify';

export default function RegisterScreen() {
  const router = useRouter();
  const api = useClienteApi();
  const network = useNetworkStatus();
  const { status, refreshSession, signOut } = useMobileAuthSession();
  const [step, setStep] = useState<RegisterStep>('account');
  const [values, setValues] = useState<MobileClienteRegisterFormValues>(initialClienteRegisterValues);
  const [fieldErrors, setFieldErrors] = useState<MobileClienteRegisterFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);

  if (status === 'cliente') {
    return <Redirect href="/(cliente)/home" />;
  }

  if (status === 'checking') {
    return (
      <Screen>
        <LoadingState message="Preparando registro..." />
      </Screen>
    );
  }

  function setField<K extends keyof MobileClienteRegisterFormValues>(
    field: K,
    value: MobileClienteRegisterFormValues[K]
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError(null);
  }

  function goToProfileStep() {
    const partial = validateClienteRegisterForm({
      ...values,
      firstName: values.firstName || 'Temporal',
      lastName: values.lastName || 'Temporal',
      dni: values.dni || '1234567',
      phone: values.phone || '11111111',
      birthDate: values.birthDate || '2000-01-01',
    });

    if (!partial.ok) {
      setFieldErrors({
        email: partial.errors.email,
        password: partial.errors.password,
        confirmPassword: partial.errors.confirmPassword,
      });
      return;
    }

    setStep('profile');
  }

  async function createAccountAndSendVerification() {
    setSubmitError(null);

    if (network.isOffline) {
      setSubmitError('Necesitás conexión para crear tu cuenta.');
      return;
    }

    const validation = validateClienteRegisterForm(values);
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await createFirebaseEmailAccount(validation.values.email, validation.values.password);
      await sendFirebaseEmailVerification(user);
      setCreatedEmail(validation.values.email);
      setStep('verify');
    } catch (error) {
      setSubmitError(mapFirebaseRegisterError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function completeBackendRegistration() {
    setSubmitError(null);

    if (network.isOffline) {
      setSubmitError('Necesitás conexión para finalizar el registro.');
      return;
    }

    const firebaseUser = getCurrentFirebaseUser();
    if (!firebaseUser) {
      setSubmitError('No encontramos la sesión de Firebase. Volvé a iniciar el registro.');
      setStep('account');
      return;
    }

    setIsSubmitting(true);
    try {
      await reloadFirebaseUser(firebaseUser);

      if (!firebaseUser.emailVerified) {
        setSubmitError('Todavía no vemos el email verificado. Abrí el link del correo y probá de nuevo.');
        return;
      }

      await firebaseUser.getIdToken(true);
      await api.registerCliente(buildClienteRegisterRequest(values));
      await refreshSession();
      router.replace('/(cliente)/home');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'No se pudo finalizar el registro.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resendVerificationEmail() {
    setSubmitError(null);
    const firebaseUser = getCurrentFirebaseUser();
    if (!firebaseUser) {
      setSubmitError('No encontramos la sesión de Firebase para reenviar el correo.');
      return;
    }

    try {
      await sendFirebaseEmailVerification(firebaseUser);
    } catch (error) {
      setSubmitError(mapFirebaseRegisterError(error));
    }
  }

  return (
    <Screen scroll>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <Stack gap="xl" style={styles.root}>
          <ScreenHeader
            eyebrow="Loopin"
            title="Crear cuenta cliente"
            description="Alta mobile segura con Firebase Auth y registro cliente en la API."
          />

          {submitError ? (
            <ErrorState title="No pudimos continuar" message={submitError} />
          ) : null}

          {step === 'account' ? (
            <Card elevated>
              <Stack gap="lg">
                <AppText variant="subtitle">1. Datos de acceso</AppText>
                <TextField
                  label="Email"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  placeholder="tu@email.com"
                  value={values.email}
                  error={fieldErrors.email}
                  onChangeText={(value) => setField('email', value)}
                />
                <TextField
                  label="Contraseña"
                  placeholder="Mínimo 6, una mayúscula y un símbolo"
                  secureTextEntry
                  value={values.password}
                  error={fieldErrors.password}
                  onChangeText={(value) => setField('password', value)}
                />
                <TextField
                  label="Confirmar contraseña"
                  placeholder="Repetí tu contraseña"
                  secureTextEntry
                  value={values.confirmPassword}
                  error={fieldErrors.confirmPassword}
                  onChangeText={(value) => setField('confirmPassword', value)}
                />
                <Button onPress={goToProfileStep}>Continuar</Button>
                <Button variant="secondary" onPress={() => router.replace('/(auth)/login')}>
                  Ya tengo cuenta
                </Button>
              </Stack>
            </Card>
          ) : null}

          {step === 'profile' ? (
            <Card elevated>
              <Stack gap="lg">
                <AppText variant="subtitle">2. Perfil cliente</AppText>
                <TextField
                  label="Nombre"
                  autoCapitalize="words"
                  value={values.firstName}
                  error={fieldErrors.firstName}
                  onChangeText={(value) => setField('firstName', value)}
                />
                <TextField
                  label="Apellido"
                  autoCapitalize="words"
                  value={values.lastName}
                  error={fieldErrors.lastName}
                  onChangeText={(value) => setField('lastName', value)}
                />
                <TextField
                  label="DNI"
                  keyboardType="number-pad"
                  value={values.dni}
                  error={fieldErrors.dni}
                  onChangeText={(value) => setField('dni', value.replace(/\D/g, ''))}
                />
                <TextField
                  label="Celular"
                  keyboardType="phone-pad"
                  value={values.phone}
                  error={fieldErrors.phone}
                  onChangeText={(value) => setField('phone', value.replace(/\D/g, ''))}
                />
                <TextField
                  label="Fecha de nacimiento"
                  placeholder="AAAA-MM-DD"
                  keyboardType="numbers-and-punctuation"
                  value={values.birthDate}
                  error={fieldErrors.birthDate}
                  onChangeText={(value) => setField('birthDate', value)}
                />
                <Card>
                  <AppText muted>
                    La localidad se completa con el valor backend por defecto hasta exponer lookups públicos para pre-registro.
                  </AppText>
                </Card>
                <Button loading={isSubmitting} onPress={() => void createAccountAndSendVerification()}>
                  Crear cuenta
                </Button>
                <Button variant="secondary" onPress={() => setStep('account')}>
                  Volver
                </Button>
              </Stack>
            </Card>
          ) : null}

          {step === 'verify' ? (
            <Card elevated>
              <Stack gap="lg">
                <AppText variant="subtitle">3. Verificá tu email</AppText>
                <AppText muted>
                  Te enviamos un correo a {createdEmail ?? values.email}. Abrí el link de verificación y después tocá finalizar.
                </AppText>
                <Divider />
                <Button loading={isSubmitting} onPress={() => void completeBackendRegistration()}>
                  Ya verifiqué, finalizar registro
                </Button>
                <Button
                  variant="secondary"
                  onPress={() => void resendVerificationEmail()}
                >
                  Reenviar email
                </Button>
                <Button
                  variant="secondary"
                  onPress={() => {
                    void signOut();
                    router.replace('/(auth)/login');
                  }}
                >
                  Ir a login
                </Button>
              </Stack>
            </Card>
          ) : null}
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
