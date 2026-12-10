// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-06, C-08, C-09, C-10, C-12).
import { Redirect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, View, type TextInput } from 'react-native';
import { isPasswordValid } from '@loopin/auth-core';
import { useClienteApi } from '@/api/useClienteApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { REACTIVATE_HREF } from '@/auth/routes';
import {
  createFirebaseEmailAccount,
  getCurrentFirebaseUser,
  reloadFirebaseUser,
  sendFirebaseEmailVerification,
} from '@/auth/authService';
import {
  AuthLayout,
  AuthLink,
  AuthMessage,
  BirthDateField,
  RegisterConfirmPasswordField,
  RegisterPasswordField,
} from '@/components/auth';
import { normalizeEmailInput } from '@/components/auth/authInput';
import {
  AppText,
  AppIcon,
  Button,
  Divider,
  LoadingState,
  Screen,
  SearchableSelect,
  TextField,
} from '@/components/ui';
import { goBackOrReplace } from '@/navigation/goBackOrReplace';
import { clearEncargadoRegisterIntent } from '@/features/register-encargado/encargadoRegisterIntent';
import { filterLocalidadesByProvincia } from '@/features/profile/profileEditForm';
import {
  buildClienteRegisterRequest,
  initialClienteRegisterValues,
  mapFirebaseRegisterError,
  validateClienteRegisterForm,
  validateClienteRegisterProfile,
  type MobileClienteRegisterFieldErrors,
  type MobileClienteRegisterFormValues,
} from '@/features/register/clienteRegisterForm';
import { useRegisterResume } from '@/features/register/useRegisterResume';
import { useLocationLookups } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

type RegisterStep = 'account' | 'profile' | 'verify';

const ACCEPT_COPY =
  'Acepto los Términos y Condiciones y confirmo que he leído la Política de Privacidad';

export default function RegisterScreen() {
  const router = useRouter();
  const api = useClienteApi();
  const network = useNetworkStatus();
  const { status, refreshSession, signOut } = useMobileAuthSession();
  const googleUser = getCurrentFirebaseUser();
  const isGoogleOnboarding = Boolean(
    googleUser?.emailVerified && googleUser.providerData.some((provider) => provider.providerId === 'google.com')
  );
  const [step, setStep] = useState<RegisterStep>(isGoogleOnboarding ? 'profile' : 'account');
  const [values, setValues] = useState<MobileClienteRegisterFormValues>(() => {
    if (!isGoogleOnboarding || !googleUser) return initialClienteRegisterValues;
    const [firstName = '', ...lastNameParts] = (googleUser.displayName ?? '').trim().split(/\s+/);
    return {
      ...initialClienteRegisterValues,
      email: googleUser.email ?? '',
      password: 'Google#OAuth1',
      confirmPassword: 'Google#OAuth1',
      firstName,
      lastName: lastNameParts.join(' '),
    };
  });
  const [fieldErrors, setFieldErrors] = useState<MobileClienteRegisterFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [tycVersion, setTycVersion] = useState<string | null>(null);
  const [termsUrl, setTermsUrl] = useState<string | null>(null);
  const [termsLoading, setTermsLoading] = useState(false);

  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);
  const lastNameRef = useRef<TextInput>(null);
  const dniRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const birthDateRef = useRef<TextInput>(null);
  const locationLookups = useLocationLookups({ enabled: step === 'profile' });

  useEffect(() => {
    void clearEncargadoRegisterIntent();
  }, []);

  useEffect(() => {
    if (step !== 'profile') return;
    let cancelled = false;
    setTermsLoading(true);
    void api
      .getTerminosActual()
      .then((response) => {
        if (cancelled) return;
        setTycVersion(response.data.version);
        setTermsUrl(response.data.url_documento);
      })
      .catch(() => {
        if (cancelled) return;
        setTycVersion(null);
        setTermsUrl(null);
        setSubmitError('No se pudieron cargar los Términos y Condiciones.');
      })
      .finally(() => {
        if (!cancelled) setTermsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [api, step]);

  const resumeProfile = useCallback((email: string) => {
    setStep('profile');
    setCreatedEmail(email || null);
    setValues((current) => ({ ...current, email: email || current.email }));
    setSubmitError(null);
  }, []);

  const resumeVerify = useCallback((email: string) => {
    setStep('verify');
    setCreatedEmail(email || null);
    setValues((current) => ({ ...current, email: email || current.email }));
    setSubmitError(null);
  }, []);

  useRegisterResume({
    onResumeProfile: resumeProfile,
    onResumeVerify: resumeVerify,
  });

  const canCreateAccount =
    Boolean(values.email.trim()) &&
    isPasswordValid(values.password) &&
    values.password === values.confirmPassword;

  const provinciaOptions = useMemo(
    () =>
      locationLookups.provincias.map((provincia) => ({
        id: provincia.pro_id,
        label: provincia.pro_nom,
      })),
    [locationLookups.provincias]
  );

  const localidadOptions = useMemo(
    () =>
      filterLocalidadesByProvincia(locationLookups.localidades, values.provinciaId).map((localidad) => ({
        id: localidad.loc_id,
        label: localidad.loc_nom,
      })),
    [locationLookups.localidades, values.provinciaId]
  );

  if (status === 'cliente') {
    return <Redirect href="/(cliente)/(tabs)/home" />;
  }

  if (status === 'needs_tyc') {
    return <Redirect href="/(auth)/terminos" />;
  }

  if (status === 'inactive') {
    return <Redirect href={REACTIVATE_HREF} />;
  }

  if (status === 'checking') {
    return (
      <Screen>
        <LoadingState message="Preparando registro..." />
      </Screen>
    );
  }

  const copy = {
    account: {
      title: 'Crear tu cuenta',
      subtitle: 'Empezá con tus datos de acceso.',
    },
    profile: {
      title: 'Completá tu perfil',
      subtitle: isGoogleOnboarding ? 'Sólo faltan algunos datos para activar tu cuenta.' : 'Contanos lo necesario para crear tu cuenta cliente.',
    },
    verify: {
      title: 'Verificá tu email',
      subtitle: `Te enviamos un correo a ${createdEmail ?? values.email}.`,
    },
  }[step];

  function setField<K extends keyof MobileClienteRegisterFormValues>(
    field: K,
    value: MobileClienteRegisterFormValues[K]
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError(null);
  }

  function validateAccountStep() {
    const partial = validateClienteRegisterForm({
      ...values,
      firstName: values.firstName || 'Temporal',
      lastName: values.lastName || 'Temporal',
      dni: values.dni || '1234567',
      phone: values.phone || '11111111',
      birthDate: values.birthDate || '2000-01-01',
      localidadId: values.localidadId || 1,
    });

    if (!partial.ok) {
      setFieldErrors({
        email: partial.errors.email,
        password: partial.errors.password,
        confirmPassword: partial.errors.confirmPassword,
      });
      return null;
    }

    return partial.values;
  }

  async function createAccountAndSendVerification() {
    setSubmitError(null);

    if (network.isOffline) {
      setSubmitError('Necesitás conexión para crear tu cuenta.');
      return;
    }

    const accountValues = validateAccountStep();
    if (!accountValues) return;

    setIsSubmitting(true);
    try {
      const user = await createFirebaseEmailAccount(accountValues.email, accountValues.password);
      await sendFirebaseEmailVerification(user);
      setCreatedEmail(accountValues.email);
      setStep('verify');
    } catch (error) {
      setSubmitError(mapFirebaseRegisterError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function verifyEmailAndContinue() {
    setSubmitError(null);

    if (network.isOffline) {
      setSubmitError('Necesitás conexión para verificar tu email.');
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
      setStep('profile');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'No pudimos verificar el email.');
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

    const validation = validateClienteRegisterProfile(values);
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      const firstError = Object.values(validation.errors).find(Boolean);
      if (firstError) {
        setSubmitError(firstError);
      }
      return;
    }

    if (!acceptedTerms || !tycVersion) {
      setSubmitError(
        'Debés aceptar los Términos y Condiciones y la Política de Privacidad para continuar.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const firebaseUser = getCurrentFirebaseUser();
      if (!firebaseUser?.emailVerified) {
        setSubmitError('Primero verificá tu email.');
        setStep('verify');
        return;
      }

      await api.registerCliente(buildClienteRegisterRequest(values, tycVersion));
      await refreshSession();
      router.replace('/(cliente)/(tabs)/home');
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
    <AuthLayout
      title={copy.title}
      subtitle={copy.subtitle}
      footer={
        step === 'account' ? (
          <AuthLink
            prefix="¿Ya tenés cuenta?"
            label="Iniciá sesión"
            onPress={() => goBackOrReplace(router, '/(auth)/login')}
          />
        ) : undefined
      }
    >
          {submitError ? <AuthMessage>{submitError}</AuthMessage> : null}

          {step === 'account' ? (
            <>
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
                  value={values.email}
                  error={fieldErrors.email}
                  leftAccessory={<AppIcon color={colors.textMuted} name="mail-outline" size={18} />}
                  onChangeText={(value) => setField('email', normalizeEmailInput(value))}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />
                <RegisterPasswordField
                  ref={passwordRef}
                  placeholder="Mínimo 8, mayúscula, minúscula y símbolo"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  textContentType="newPassword"
                  autoComplete="new-password"
                  value={values.password}
                  error={fieldErrors.password}
                  onChangeText={(value) => setField('password', value)}
                  onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                />
                <RegisterConfirmPasswordField
                  ref={confirmPasswordRef}
                  password={values.password}
                  placeholder="Repetí tu contraseña"
                  returnKeyType="go"
                  textContentType="newPassword"
                  autoComplete="new-password"
                  value={values.confirmPassword}
                  error={fieldErrors.confirmPassword}
                  onChangeText={(value) => setField('confirmPassword', value)}
                  onSubmitEditing={() => {
                    if (!isSubmitting && canCreateAccount) {
                      void createAccountAndSendVerification();
                    }
                  }}
                />
                <Button
                  disabled={!canCreateAccount}
                  loading={isSubmitting}
                  onPress={() => void createAccountAndSendVerification()}
                >
                  Registrarme
                </Button>
            </>
          ) : null}

          {step === 'profile' ? (
            <>
                <TextField
                  label="Nombre"
                  placeholder="Tu nombre"
                  autoCapitalize="words"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  textContentType="givenName"
                  value={values.firstName}
                  error={fieldErrors.firstName}
                  leftAccessory={<AppIcon color={colors.textMuted} name="person-outline" size={18} />}
                  onChangeText={(value) => setField('firstName', value)}
                  onSubmitEditing={() => lastNameRef.current?.focus()}
                />
                <TextField
                  ref={lastNameRef}
                  label="Apellido"
                  placeholder="Tu apellido"
                  autoCapitalize="words"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  textContentType="familyName"
                  value={values.lastName}
                  error={fieldErrors.lastName}
                  leftAccessory={<AppIcon color={colors.textMuted} name="people-outline" size={18} />}
                  onChangeText={(value) => setField('lastName', value)}
                  onSubmitEditing={() => dniRef.current?.focus()}
                />
                <TextField
                  ref={dniRef}
                  label="DNI"
                  placeholder="12345678"
                  keyboardType="number-pad"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  value={values.dni}
                  error={fieldErrors.dni}
                  leftAccessory={<AppIcon color={colors.textMuted} name="card-outline" size={18} />}
                  onChangeText={(value) => setField('dni', value.replace(/\D/g, ''))}
                  onSubmitEditing={() => phoneRef.current?.focus()}
                />
                <TextField
                  ref={phoneRef}
                  label="Celular"
                  placeholder="3511234567"
                  keyboardType="phone-pad"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  textContentType="telephoneNumber"
                  value={values.phone}
                  error={fieldErrors.phone}
                  leftAccessory={<AppIcon color={colors.textMuted} name="call-outline" size={18} />}
                  onChangeText={(value) => setField('phone', value.replace(/\D/g, ''))}
                  onSubmitEditing={() => birthDateRef.current?.focus()}
                />
                <BirthDateField
                  ref={birthDateRef}
                  value={values.birthDate}
                  error={fieldErrors.birthDate}
                  returnKeyType="done"
                  leftAccessory={<AppIcon color={colors.textMuted} name="calendar-outline" size={18} />}
                  onChangeText={(value) => setField('birthDate', value)}
                />
                <SearchableSelect
                  label="Provincia"
                  options={provinciaOptions}
                  value={values.provinciaId}
                  placeholder={locationLookups.isLoading ? 'Cargando provincias…' : 'Elegí una provincia'}
                  searchPlaceholder="Buscar provincia…"
                  disabled={locationLookups.isLoading}
                  onChange={(option) => {
                    setField('provinciaId', Number(option.id));
                    setField('localidadId', 0);
                  }}
                />
                <SearchableSelect
                  label="Localidad / ciudad"
                  options={localidadOptions}
                  value={values.localidadId > 0 ? values.localidadId : null}
                  placeholder={values.provinciaId ? 'Elegí una localidad' : 'Primero elegí provincia'}
                  searchPlaceholder="Buscar localidad…"
                  disabled={!values.provinciaId || locationLookups.isLoading}
                  error={fieldErrors.localidadId}
                  emptyMessage="No encontramos localidades para esa provincia."
                  onChange={(option) => {
                    setField('localidadId', Number(option.id));
                    const matched = locationLookups.localidades.find(
                      (item) => item.loc_id === Number(option.id)
                    );
                    if (matched) setField('provinciaId', matched.pro_id);
                  }}
                />
                {locationLookups.errorMessage ? (
                  <AuthMessage>{locationLookups.errorMessage}</AuthMessage>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (termsUrl) void Linking.openURL(termsUrl);
                    else {
                      setSubmitError(
                        'Los términos no están disponibles temporalmente.'
                      );
                    }
                  }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}
                >
                  <AppIcon color={colors.brand} name="document-text-outline" size={18} />
                  <AppText style={{ color: colors.brand, fontWeight: '600' }}>
                    Ver Términos y Política de Privacidad
                    {tycVersion ? ` (v${tycVersion})` : ''}
                  </AppText>
                </Pressable>

                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: acceptedTerms }}
                  onPress={() => setAcceptedTerms((value) => !value)}
                  style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginVertical: 12 }}
                >
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      borderWidth: 1.5,
                      borderColor: acceptedTerms ? colors.brand : colors.border,
                      backgroundColor: acceptedTerms ? colors.brand : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginTop: 2,
                    }}
                  >
                    {acceptedTerms ? (
                      <AppIcon color={colors.surface} name="checkmark" size={14} />
                    ) : null}
                  </View>
                  <AppText style={{ flex: 1, lineHeight: 20 }}>{ACCEPT_COPY}</AppText>
                </Pressable>

                <Button
                  loading={isSubmitting || termsLoading}
                  disabled={!acceptedTerms || !tycVersion}
                  onPress={() => void completeBackendRegistration()}
                >
                  Finalizar registro
                </Button>
                <AuthLink label="Volver a verificar email" onPress={() => setStep('verify')} />
            </>
          ) : null}

          {step === 'verify' ? (
            <>
                <AppText muted>
                  Abrí el link de verificación y después volvé para finalizar el registro.
                </AppText>
                <Divider />
                <Button loading={isSubmitting} onPress={() => void verifyEmailAndContinue()}>
                  Ya verifiqué mi email
                </Button>
                <Button variant="secondary" onPress={() => void resendVerificationEmail()}>
                  Reenviar email
                </Button>
                <AuthLink
                  label="Ir al inicio"
                  onPress={() => {
                    void signOut();
                    router.replace('/(auth)/login');
                  }}
                />
            </>
          ) : null}
    </AuthLayout>
  );
}
