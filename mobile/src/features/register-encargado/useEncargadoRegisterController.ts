// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-06, C-08, C-09, C-10, C-12).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { isPasswordValid } from '@loopin/auth-core';
import { useAuthApi } from '@/api/useAuthApi';
import { useBusinessStatusApi } from '@/api/useBusinessStatusApi';
import { useClienteApi } from '@/api/useClienteApi';
import { useCommerceApi } from '@/api/useCommerceApi';
import { useEncargadoRegisterApi } from '@/api/useEncargadoRegisterApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  createFirebaseEmailAccount,
  getCurrentFirebaseUser,
  reloadFirebaseUser,
  sendFirebaseEmailVerification,
} from '@/auth/authService';
import { useOverlay } from '@/context/OverlayContext';
import { filterLocalidadesByProvincia } from '@/features/profile/profileEditForm';
import { mapFirebaseRegisterError } from '@/features/register/clienteRegisterForm';
import {
  buildBusinessGenerationRequest,
  initialEncargadoBusinessValues,
  validateEncargadoBusinessForm,
  type MobileEncargadoBusinessFieldErrors,
  type MobileEncargadoBusinessFormValues,
} from '@/features/register-encargado/businessForm';
import {
  clearEncargadoProfile,
  readEncargadoProfile,
  saveEncargadoProfile,
} from '@/features/register-encargado/encargadoProfileStorage';
import {
  clearEncargadoRegisterIntent,
  setEncargadoRegisterIntent,
} from '@/features/register-encargado/encargadoRegisterIntent';
import {
  getEncargadoSetupStatus,
  isEncargadoBusinessAlreadyExistsError,
} from '@/features/register-encargado/encargadoSetup';
import {
  buildManagerRegistrationRequest,
  initialEncargadoManagerValues,
  validateEncargadoManagerForm,
  type MobileEncargadoManagerFieldErrors,
  type MobileEncargadoManagerFormValues,
} from '@/features/register-encargado/managerForm';
import { useEncargadoRegisterResume } from '@/features/register-encargado/useEncargadoRegisterResume';
import { useLocationLookups } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';

export type EncargadoRegisterStep = 'account' | 'verify' | 'manager' | 'business';

type AccountFieldErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};

const DASHBOARD_HREF = '/(encargado)/dashboard' as const;

export function useEncargadoRegisterController() {
  const router = useRouter();
  const overlay = useOverlay();
  const network = useNetworkStatus();
  const clienteApi = useClienteApi();
  const encargadoApi = useEncargadoRegisterApi();
  const commerceApi = useCommerceApi();
  const authApi = useAuthApi();
  const businessStatusApi = useBusinessStatusApi();
  const { status, refreshSession, signOut, signInGoogle } = useMobileAuthSession();

  const [step, setStep] = useState<EncargadoRegisterStep>('account');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountErrors, setAccountErrors] = useState<AccountFieldErrors>({});
  const [managerValues, setManagerValues] =
    useState<MobileEncargadoManagerFormValues>(initialEncargadoManagerValues);
  const [managerErrors, setManagerErrors] = useState<MobileEncargadoManagerFieldErrors>({});
  const [businessValues, setBusinessValues] =
    useState<MobileEncargadoBusinessFormValues>(initialEncargadoBusinessValues);
  const [businessErrors, setBusinessErrors] = useState<MobileEncargadoBusinessFieldErrors>({});
  const [inlineFirstName, setInlineFirstName] = useState('');
  const [inlineLastName, setInlineLastName] = useState('');
  const [hasStoredProfile, setHasStoredProfile] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);
  const [tycVersion, setTycVersion] = useState<string | null>(null);
  const [termsUrl, setTermsUrl] = useState<string | null>(null);
  const [termsLoading, setTermsLoading] = useState(false);
  const [setupChecking, setSetupChecking] = useState(false);

  const locationLookups = useLocationLookups({ enabled: step === 'business' });
  const rubrosQuery = useQuery({
    queryKey: ['mobile', 'register-encargado', 'rubros'],
    queryFn: () => commerceApi.getRubros(),
    enabled: step === 'business',
    staleTime: 60_000,
  });

  useEffect(() => {
    void setEncargadoRegisterIntent();
  }, []);

  useEffect(() => {
    if (step !== 'manager') return;
    let cancelled = false;
    setTermsLoading(true);
    void clienteApi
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
  }, [clienteApi, step]);

  useEffect(() => {
    if (step !== 'business') return;
    void readEncargadoProfile().then((profile) => {
      setHasStoredProfile(Boolean(profile));
      if (profile) {
        setInlineFirstName(profile.es_nom);
        setInlineLastName(profile.es_ape);
      }
    });
  }, [step]);

  useEffect(() => {
    if (status !== 'encargado') return;
    let cancelled = false;
    setSetupChecking(true);
    void getEncargadoSetupStatus(authApi, businessStatusApi)
      .then(async (setup) => {
        if (cancelled) return;
        if (setup === 'complete') {
          await clearEncargadoRegisterIntent();
          await clearEncargadoProfile();
          router.replace(DASHBOARD_HREF);
          return;
        }
        if (setup === 'manager_only') {
          setStep('business');
        }
      })
      .finally(() => {
        if (!cancelled) setSetupChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authApi, businessStatusApi, router, status]);

  const resumeManager = useCallback((resumeEmail: string) => {
    setStep('manager');
    setCreatedEmail(resumeEmail || null);
    setEmail((current) => resumeEmail || current);
    setSubmitError(null);
  }, []);

  const resumeVerify = useCallback((resumeEmail: string) => {
    setStep('verify');
    setCreatedEmail(resumeEmail || null);
    setEmail((current) => resumeEmail || current);
    setSubmitError(null);
  }, []);

  const resumeBusiness = useCallback((resumeEmail: string) => {
    setStep('business');
    setCreatedEmail(resumeEmail || null);
    setEmail((current) => resumeEmail || current);
    setSubmitError(null);
  }, []);

  useEncargadoRegisterResume({
    onResumeManager: resumeManager,
    onResumeVerify: resumeVerify,
    onResumeBusiness: resumeBusiness,
  });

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
      filterLocalidadesByProvincia(locationLookups.localidades, businessValues.provinciaId).map(
        (localidad) => ({
          id: localidad.loc_id,
          label: localidad.loc_nom,
        })
      ),
    [businessValues.provinciaId, locationLookups.localidades]
  );

  const rubroOptions = useMemo(
    () =>
      (rubrosQuery.data?.rubros ?? []).map((rubro) => ({
        id: rubro.rub_id,
        label: rubro.rub_nom,
      })),
    [rubrosQuery.data?.rubros]
  );

  const canCreateAccount =
    Boolean(email.trim()) && isPasswordValid(password) && password === confirmPassword;

  function setManagerField<K extends keyof MobileEncargadoManagerFormValues>(
    field: K,
    value: MobileEncargadoManagerFormValues[K]
  ) {
    setManagerValues((current) => ({ ...current, [field]: value }));
    setManagerErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError(null);
  }

  function setBusinessField<K extends keyof MobileEncargadoBusinessFormValues>(
    field: K,
    value: MobileEncargadoBusinessFormValues[K]
  ) {
    setBusinessValues((current) => ({ ...current, [field]: value }));
    setBusinessErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError(null);
  }

  function validateAccountStep() {
    const nextErrors: AccountFieldErrors = {};
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Ingresá un email válido.';
    }
    if (!isPasswordValid(password)) {
      nextErrors.password = 'La contraseña no cumple los requisitos.';
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }
    setAccountErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function goToDashboardAfterBusiness() {
    await clearEncargadoRegisterIntent();
    await clearEncargadoProfile();
    await refreshSession();
    router.replace(DASHBOARD_HREF);
  }

  async function createAccountAndSendVerification() {
    setSubmitError(null);
    if (network.isOffline) {
      setSubmitError('Necesitás conexión para crear tu cuenta.');
      return;
    }
    if (!validateAccountStep()) return;

    setIsSubmitting(true);
    try {
      await setEncargadoRegisterIntent();
      const user = await createFirebaseEmailAccount(email.trim(), password);
      await sendFirebaseEmailVerification(user);
      setCreatedEmail(email.trim());
      setStep('verify');
    } catch (error) {
      setSubmitError(mapFirebaseRegisterError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleContinue() {
    setSubmitError(null);
    if (network.isOffline) {
      setSubmitError('Necesitás conexión para continuar con Google.');
      return;
    }
    setIsGoogleSubmitting(true);
    try {
      await setEncargadoRegisterIntent();
      const outcome = await signInGoogle();
      if (outcome === 'verify_email') {
        setStep('verify');
        return;
      }
      if (outcome === 'onboarding' || outcome === 'forbidden') {
        setStep('manager');
        return;
      }
      if (outcome === 'encargado') {
        const setup = await getEncargadoSetupStatus(authApi, businessStatusApi);
        if (setup === 'manager_only') {
          setStep('business');
          return;
        }
        await clearEncargadoRegisterIntent();
        await clearEncargadoProfile();
        router.replace(DASHBOARD_HREF);
        return;
      }
      if (outcome === 'cliente') {
        setSubmitError('Esta cuenta ya es de cliente. Usá otra para registrar un comercio.');
        return;
      }
      setSubmitError('No pudimos continuar con Google. Intentá de nuevo.');
    } catch (error) {
      setSubmitError(mapFirebaseRegisterError(error));
    } finally {
      setIsGoogleSubmitting(false);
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
        setSubmitError(
          'Todavía no vemos el email verificado. Abrí el link del correo y probá de nuevo.'
        );
        return;
      }
      await firebaseUser.getIdToken(true);
      setStep('manager');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'No pudimos verificar el email.');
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

  function submitManagerRegistration() {
    setSubmitError(null);
    if (network.isOffline) {
      setSubmitError('Necesitás conexión para registrar el encargado.');
      return;
    }

    const validation = validateEncargadoManagerForm(managerValues);
    if (!validation.ok) {
      setManagerErrors(validation.errors);
      const firstError = Object.values(validation.errors).find(Boolean);
      if (firstError) setSubmitError(firstError);
      return;
    }

    if (!tycVersion) {
      setSubmitError('No se pudo obtener la versión de los Términos y Condiciones.');
      return;
    }

    overlay.confirm({
      title: 'Confirmá tu DNI / CUIT',
      message: `Vas a registrar el documento ${validation.values.dni}. ¿Es correcto?`,
      confirmLabel: 'Confirmar y continuar',
      variant: 'danger',
      onConfirm: async () => {
        setIsSubmitting(true);
        try {
          const firebaseUser = getCurrentFirebaseUser();
          if (!firebaseUser?.emailVerified) {
            setSubmitError('Primero verificá tu email.');
            setStep('verify');
            return;
          }

          await encargadoApi.registerManager(
            buildManagerRegistrationRequest(validation.values, tycVersion)
          );
          await saveEncargadoProfile({
            es_nom: validation.values.firstName.trim(),
            es_ape: validation.values.lastName.trim(),
          });
          await refreshSession();
          setStep('business');
        } catch (error) {
          setSubmitError(
            error instanceof Error ? error.message : 'No se pudo registrar el encargado.'
          );
          throw error;
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  }

  async function submitBusinessRegistration() {
    setSubmitError(null);
    if (network.isOffline) {
      setSubmitError('Necesitás conexión para crear el negocio.');
      return;
    }

    const validation = validateEncargadoBusinessForm(businessValues);
    if (!validation.ok) {
      setBusinessErrors(validation.errors);
      const firstError = Object.values(validation.errors).find(Boolean);
      if (firstError) setSubmitError(firstError);
      return;
    }

    let profile = await readEncargadoProfile();
    if (!profile) {
      if (inlineFirstName.trim().length < 2 || inlineLastName.trim().length < 2) {
        setSubmitError('Ingresá tu nombre y apellido para continuar.');
        return;
      }
      profile = {
        es_nom: inlineFirstName.trim(),
        es_ape: inlineLastName.trim(),
      };
      await saveEncargadoProfile(profile);
    }

    setIsSubmitting(true);
    try {
      await encargadoApi.generateBusiness(
        buildBusinessGenerationRequest(validation.values, profile)
      );
      await goToDashboardAfterBusiness();
    } catch (error) {
      if (isEncargadoBusinessAlreadyExistsError(error)) {
        await goToDashboardAfterBusiness();
        return;
      }
      setSubmitError(error instanceof Error ? error.message : 'No se pudo crear el negocio.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    status,
    setupChecking,
    step,
    setStep,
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
    rubrosLoading: rubrosQuery.isLoading,
    locationLoading: locationLookups.isLoading,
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
  };
}
