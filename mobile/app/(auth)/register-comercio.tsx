// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-08, E-01).
import { Redirect, useRouter } from 'expo-router';
import { useRef } from 'react';
import { Linking, Pressable, StyleSheet, View, type TextInput } from 'react-native';
import { REACTIVATE_HREF } from '@/auth/routes';
import {
  AuthLayout,
  AuthLink,
  AuthMessage,
  RegisterConfirmPasswordField,
  RegisterPasswordField,
  SocialSignInButton,
} from '@/components/auth';
import { normalizeEmailInput } from '@/components/auth/authInput';
import {
  AppIcon,
  AppText,
  Button,
  Divider,
  LoadingState,
  Screen,
  SearchableSelect,
  TextField,
} from '@/components/ui';
import { LocationPickerField } from '@/features/register-encargado/LocationPickerField';
import { setEncargadoRegisterIntent } from '@/features/register-encargado/encargadoRegisterIntent';
import { useEncargadoRegisterController } from '@/features/register-encargado/useEncargadoRegisterController';
import { goBackOrReplace } from '@/navigation/goBackOrReplace';
import { colors, spacing } from '@/theme/tokens';

const ACCEPT_COPY =
  'Acepto los Términos y Condiciones y confirmo que he leído la Política de Privacidad';

export default function RegisterComercioScreen() {
  const router = useRouter();
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);
  const lastNameRef = useRef<TextInput>(null);
  const dniRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);

  const {
    status,
    setupChecking,
    step,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    accountErrors,
    setAccountErrors,
    managerValues,
    managerErrors,
    businessValues,
    businessErrors,
    inlineFirstName,
    setInlineFirstName,
    inlineLastName,
    setInlineLastName,
    hasStoredProfile,
    submitError,
    setSubmitError,
    isSubmitting,
    isGoogleSubmitting,
    createdEmail,
    tycVersion,
    termsUrl,
    termsLoading,
    provinciaOptions,
    localidadOptions,
    rubroOptions,
    rubrosLoading,
    locationLoading,
    canCreateAccount,
    network,
    signOut,
    setManagerField,
    setBusinessField,
    createAccountAndSendVerification,
    handleGoogleContinue,
    verifyEmailAndContinue,
    resendVerificationEmail,
    submitManagerRegistration,
    submitBusinessRegistration,
  } = useEncargadoRegisterController();

  const copy = {
    account: {
      title: 'Registrá tu negocio',
      subtitle: 'Paso 1 de 3 — creá tu cuenta con email verificado.',
    },
    verify: {
      title: 'Verificá tu email',
      subtitle: `Te enviamos un correo a ${createdEmail ?? email}.`,
    },
    manager: {
      title: 'Datos del encargado',
      subtitle: 'Paso 2 de 3 — registrá tu perfil de negocio.',
    },
    business: {
      title: 'Tu negocio',
      subtitle: 'Paso 3 de 3 — datos del comercio y sucursal.',
    },
  }[step];

  if (status === 'cliente') {
    return <Redirect href="/(cliente)/(tabs)/home" />;
  }

  if (status === 'needs_tyc') {
    return <Redirect href="/(auth)/terminos" />;
  }

  if (status === 'inactive') {
    return <Redirect href={REACTIVATE_HREF} />;
  }

  if (status === 'checking' || setupChecking) {
    return (
      <Screen>
        <LoadingState message="Preparando registro…" />
      </Screen>
    );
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
          <SocialSignInButton
            disabled={network.isOffline || isSubmitting || isGoogleSubmitting}
            loading={isGoogleSubmitting}
            onPress={() => void handleGoogleContinue()}
          />
          <Divider />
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
            error={accountErrors.email}
            leftAccessory={<AppIcon color={colors.textMuted} name="mail-outline" size={18} />}
            onChangeText={(value) => {
              setEmail(normalizeEmailInput(value));
              setAccountErrors((current) => ({ ...current, email: undefined }));
              setSubmitError(null);
            }}
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <RegisterPasswordField
            ref={passwordRef}
            placeholder="Mínimo 8, mayúscula, minúscula y símbolo"
            returnKeyType="next"
            blurOnSubmit={false}
            textContentType="newPassword"
            autoComplete="new-password"
            value={password}
            error={accountErrors.password}
            onChangeText={(value) => {
              setPassword(value);
              setAccountErrors((current) => ({ ...current, password: undefined }));
              setSubmitError(null);
            }}
            onSubmitEditing={() => confirmPasswordRef.current?.focus()}
          />
          <RegisterConfirmPasswordField
            ref={confirmPasswordRef}
            password={password}
            placeholder="Repetí tu contraseña"
            returnKeyType="go"
            textContentType="newPassword"
            autoComplete="new-password"
            value={confirmPassword}
            error={accountErrors.confirmPassword}
            onChangeText={(value) => {
              setConfirmPassword(value);
              setAccountErrors((current) => ({ ...current, confirmPassword: undefined }));
              setSubmitError(null);
            }}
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
            Continuar
          </Button>
          <AuthLink
            prefix="¿Sos cliente?"
            label="Creá tu cuenta acá"
            onPress={() => router.push('/(auth)/register')}
          />
        </>
      ) : null}

      {step === 'verify' ? (
        <>
          <AppText muted>
            Abrí el link de verificación y después volvé para continuar el alta de tu comercio.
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
              void setEncargadoRegisterIntent();
              void signOut();
              router.replace('/(auth)/login?flow=encargado');
            }}
          />
        </>
      ) : null}

      {step === 'manager' ? (
        <>
          <TextField
            label="Tu nombre"
            placeholder="Nombre"
            autoCapitalize="words"
            returnKeyType="next"
            blurOnSubmit={false}
            textContentType="givenName"
            value={managerValues.firstName}
            error={managerErrors.firstName}
            leftAccessory={<AppIcon color={colors.textMuted} name="person-outline" size={18} />}
            onChangeText={(value) => setManagerField('firstName', value)}
            onSubmitEditing={() => lastNameRef.current?.focus()}
          />
          <TextField
            ref={lastNameRef}
            label="Tu apellido"
            placeholder="Apellido"
            autoCapitalize="words"
            returnKeyType="next"
            blurOnSubmit={false}
            textContentType="familyName"
            value={managerValues.lastName}
            error={managerErrors.lastName}
            leftAccessory={<AppIcon color={colors.textMuted} name="people-outline" size={18} />}
            onChangeText={(value) => setManagerField('lastName', value)}
            onSubmitEditing={() => dniRef.current?.focus()}
          />
          <TextField
            ref={dniRef}
            label="DNI / CUIT"
            placeholder="20300111222"
            keyboardType="number-pad"
            returnKeyType="next"
            blurOnSubmit={false}
            value={managerValues.dni}
            error={managerErrors.dni}
            leftAccessory={<AppIcon color={colors.textMuted} name="card-outline" size={18} />}
            onChangeText={(value) => setManagerField('dni', value.replace(/\D/g, ''))}
            onSubmitEditing={() => phoneRef.current?.focus()}
          />
          <TextField
            ref={phoneRef}
            label="Celular (opcional)"
            placeholder="1122334455"
            keyboardType="phone-pad"
            returnKeyType="done"
            value={managerValues.phone}
            error={managerErrors.phone}
            leftAccessory={<AppIcon color={colors.textMuted} name="call-outline" size={18} />}
            onChangeText={(value) => setManagerField('phone', value.replace(/\D/g, ''))}
          />

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (termsUrl) void Linking.openURL(termsUrl);
              else setSubmitError('Los términos no están disponibles temporalmente.');
            }}
            style={styles.termsLink}
          >
            <AppIcon color={colors.brand} name="document-text-outline" size={18} />
            <AppText style={styles.termsLinkText}>
              Ver Términos y Política de Privacidad
              {tycVersion ? ` (v${tycVersion})` : ''}
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: managerValues.acceptedTerms }}
            onPress={() => setManagerField('acceptedTerms', !managerValues.acceptedTerms)}
            style={styles.checkboxRow}
          >
            <View
              style={[styles.checkbox, managerValues.acceptedTerms ? styles.checkboxChecked : null]}
            >
              {managerValues.acceptedTerms ? (
                <AppIcon color={colors.surface} name="checkmark" size={14} />
              ) : null}
            </View>
            <AppText style={styles.checkboxLabel}>{ACCEPT_COPY}</AppText>
          </Pressable>
          {managerErrors.acceptedTerms ? (
            <AuthMessage>{managerErrors.acceptedTerms}</AuthMessage>
          ) : null}

          <Button
            loading={isSubmitting || termsLoading}
            disabled={!tycVersion}
            onPress={submitManagerRegistration}
          >
            Continuar
          </Button>
        </>
      ) : null}

      {step === 'business' ? (
        <>
          <View style={styles.notice}>
            <AppText style={styles.noticeText}>
              Tu comercio se crea activo internamente y pasa por revisión antes de publicarse.
            </AppText>
          </View>

          {!hasStoredProfile ? (
            <>
              <TextField
                label="Tu nombre"
                placeholder="Nombre"
                autoCapitalize="words"
                value={inlineFirstName}
                leftAccessory={<AppIcon color={colors.textMuted} name="person-outline" size={18} />}
                onChangeText={setInlineFirstName}
              />
              <TextField
                label="Tu apellido"
                placeholder="Apellido"
                autoCapitalize="words"
                value={inlineLastName}
                leftAccessory={<AppIcon color={colors.textMuted} name="people-outline" size={18} />}
                onChangeText={setInlineLastName}
              />
            </>
          ) : null}

          <TextField
            label="Nombre del negocio"
            placeholder="Nombre del negocio"
            value={businessValues.businessName}
            error={businessErrors.businessName}
            leftAccessory={<AppIcon color={colors.textMuted} name="storefront-outline" size={18} />}
            onChangeText={(value) => setBusinessField('businessName', value)}
          />
          <TextField
            label="Nombre de la sucursal"
            placeholder="Sucursal Centro"
            value={businessValues.branchName}
            error={businessErrors.branchName}
            leftAccessory={<AppIcon color={colors.textMuted} name="business-outline" size={18} />}
            onChangeText={(value) => setBusinessField('branchName', value)}
          />

          <SearchableSelect
            label="Provincia"
            options={provinciaOptions}
            value={businessValues.provinciaId}
            placeholder={locationLoading ? 'Cargando provincias…' : 'Seleccioná una provincia'}
            searchPlaceholder="Buscar provincia…"
            disabled={locationLoading}
            onChange={(option) => {
              setBusinessField('provinciaId', Number(option.id));
              setBusinessField('localidadId', 0);
            }}
          />
          <SearchableSelect
            label="Localidad"
            options={localidadOptions}
            value={businessValues.localidadId > 0 ? businessValues.localidadId : null}
            placeholder={
              businessValues.provinciaId ? 'Seleccioná una localidad' : 'Primero elegí provincia'
            }
            searchPlaceholder="Buscar localidad…"
            disabled={!businessValues.provinciaId || locationLoading}
            error={businessErrors.localidadId}
            emptyMessage="No encontramos localidades para esa provincia."
            onChange={(option) => setBusinessField('localidadId', Number(option.id))}
          />

          <LocationPickerField
            value={{
              address: businessValues.address,
              lat: businessValues.lat ?? null,
              lng: businessValues.lng ?? null,
            }}
            error={businessErrors.address}
            onChange={(next) => {
              setBusinessField('address', next.address);
              setBusinessField('lat', next.lat);
              setBusinessField('lng', next.lng);
            }}
          />

          <TextField
            label="Celular del comercio"
            placeholder="1122334455"
            keyboardType="phone-pad"
            value={businessValues.phone}
            error={businessErrors.phone}
            leftAccessory={<AppIcon color={colors.textMuted} name="call-outline" size={18} />}
            onChangeText={(value) => setBusinessField('phone', value.replace(/\D/g, ''))}
          />

          <SearchableSelect
            label="Rubro"
            options={rubroOptions}
            value={businessValues.rubroId > 0 ? businessValues.rubroId : null}
            placeholder={rubrosLoading ? 'Cargando rubros…' : 'Seleccioná un rubro'}
            searchPlaceholder="Buscar rubro…"
            error={businessErrors.rubroId}
            onChange={(option) => setBusinessField('rubroId', Number(option.id))}
          />

          <Button loading={isSubmitting} onPress={() => void submitBusinessRegistration()}>
            Crear negocio y continuar
          </Button>
        </>
      ) : null}
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  termsLink: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  termsLinkText: {
    color: colors.brand,
    flex: 1,
    fontWeight: '600',
  },
  checkboxRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  checkbox: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 6,
    borderWidth: 1.5,
    height: 22,
    justifyContent: 'center',
    marginTop: 2,
    width: 22,
  },
  checkboxChecked: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  checkboxLabel: {
    flex: 1,
    lineHeight: 20,
  },
  notice: {
    backgroundColor: '#FFF8E8',
    borderColor: '#F5D78E',
    borderRadius: 8,
    borderWidth: 1,
    padding: spacing.md,
  },
  noticeText: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
});
