"use client";

import { useState } from 'react';
import { Building, MapPin, Phone, Tag, User } from 'lucide-react';
import { Controller } from 'react-hook-form';
import toast from 'react-hot-toast';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { AUTH_BRAND_COPY } from '@/components/auth/authBrandCopy';
import Button from '@/components/ui/buttons/Button';
import { authPrimary } from '@/components/ui/buttons/buttonPresets';
import FormInput from '@/components/ui/inputs/FormInput';
import { Select } from '@/components/ui/inputs/Select';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import Modal from '@/components/landing/Modal';
import { useEncargadoBusinessForm } from '@/hooks/register/encargado/useEncargadoBusinessForm';
import {
    readEncargadoProfileFromStorage,
    useEncargadoBusinessSubmit,
} from '@/hooks/register/encargado/useEncargadoRegisterSubmit';
import { useEncargadoRegisterNavigation } from '@/hooks/register/encargado/useEncargadoRegisterNavigation';
import { useEncargadoRegisterResume } from '@/hooks/register/encargado/useEncargadoRegisterResume';
import { useEncargadoProfileBootstrap } from '@/hooks/register/encargado/useEncargadoProfileBootstrap';
import { getEncargadoStepAccess } from '@/lib/register/encargado/encargadoStepAccess';
import { useBusinessLookups } from '@/hooks/business/useBusiness';
import { useLocationForm } from '@/hooks/useLocationForm';
import { useAuth } from '@/hooks/useAuth';
import { useEncargadoRegisterDraft } from '@/context/EncargadoRegisterContext';
import { clearEncargadoRegisterIntent } from '@/lib/auth/registerIntent';
import { clearEncargadoSetupStatusCache } from '@/lib/auth/encargadoSetup';
import { LocationPicker } from '@/components/maps/LocationPicker';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';

/** Campos del alta de comercio que el back puede rechazar y están en pantalla. */
const BUSINESS_SERVER_FIELDS = {
    neg_nom: 'negocio.neg_nom',
    suc_nom: 'sucursal.suc_nom',
    suc_dir: 'sucursal.suc_dir',
    // La ubicación se corrige desde la dirección y el pin del mismo campo.
    suc_lat: 'sucursal.suc_dir',
    suc_lng: 'sucursal.suc_dir',
    suc_cel: 'sucursal.suc_cel',
} as const;

export function EncargadoRegisterStep3Container() {
    const { goToLogin } = useEncargadoRegisterNavigation();
    const { draft, setEncargadoProfile } = useEncargadoRegisterDraft();
    const [showBusinessExistsModal, setShowBusinessExistsModal] = useState(false);
    const [inlineNom, setInlineNom] = useState('');
    const [inlineApe, setInlineApe] = useState('');
    const {
        token,
        emailNotVerified,
        isLoading: authLoading,
        hasLoadedFromStorage,
        refreshAuthSessionAndRedirectHome,
        encargadoSetup,
    } = useAuth();

    const access = getEncargadoStepAccess({
        hasLoadedFromStorage,
        authLoading,
        token,
        emailNotVerified,
    });

    const encargadoProfile =
        draft.encargadoProfile ?? readEncargadoProfileFromStorage();

    const { isChecking: resumeChecking } = useEncargadoRegisterResume({
        enabled: access === 'ready',
        token,
        onSetupComplete: async () => {
            clearEncargadoRegisterIntent();
            clearEncargadoSetupStatusCache();
            await refreshAuthSessionAndRedirectHome();
        },
    });

    const profileBootstrapping = useEncargadoProfileBootstrap({
        enabled: access === 'ready' && encargadoSetup !== 'complete' && !resumeChecking,
        token,
        hasLocalProfile: Boolean(encargadoProfile),
    });

    const resolvedProfile =
        draft.encargadoProfile ?? readEncargadoProfileFromStorage();

    const form = useEncargadoBusinessForm();
    const { submit, isLoading } = useEncargadoBusinessSubmit();
    const { rubros, localidades, provincias } = useBusinessLookups(
        access === 'ready' && !resumeChecking
    );
    const location = useLocationForm();

    const rubroOptions =
        rubros.data?.rubros.map((rubro) => ({
            value: rubro.rub_id,
            label: rubro.rub_nom,
        })) ?? [];

    const lookupsLoading =
        access === 'ready' &&
        !resumeChecking &&
        (rubros.isLoading ||
            localidades.isLoading ||
            provincias.isLoading ||
            location.isLoading);

    const handleExistingBusiness = async () => {
        setShowBusinessExistsModal(false);
        clearEncargadoRegisterIntent();
        clearEncargadoSetupStatusCache();
        await refreshAuthSessionAndRedirectHome();
    };

    if (
        access === 'loading' ||
        encargadoSetup === 'complete' ||
        resumeChecking ||
        lookupsLoading ||
        profileBootstrapping
    ) {
        return (
            <div className="h-screen flex items-center justify-center">
                <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
            </div>
        );
    }

    if (access === 'login') {
        return (
            <AuthLayout
                mobileTitle="Iniciá sesión"
                mobileSubtitle="Necesitás iniciar sesión para crear tu negocio"
                desktopTitle="Iniciá sesión"
                desktopSubtitle="Necesitás iniciar sesión para crear tu negocio"
                brandEyebrow={AUTH_BRAND_COPY.encargadoNeedLogin.eyebrow}
                brandHeadline={[...AUTH_BRAND_COPY.encargadoNeedLogin.headline]}
            >
                <Button
                    {...authPrimary}
                    onClick={() => goToLogin({ registerFlow: true })}
                >
                    Ir al login
                </Button>
            </AuthLayout>
        );
    }

    const locId = form.watch('sucursal.loc_id');
    const rubId = form.watch('sucursal.rub_id');
    const hasProfile = Boolean(resolvedProfile);
    const hasInlineProfile =
        inlineNom.trim().length >= 2 && inlineApe.trim().length >= 2;
    const canSubmit =
        form.isValid &&
        rubId > 0 &&
        locId > 0 &&
        location.selectedLocalidad != null &&
        (hasProfile || hasInlineProfile);

    const onSubmit = form.handleSubmit(async (data) => {
        if (!hasProfile) {
            if (!hasInlineProfile) {
                toast.error('Ingresá tu nombre y apellido para continuar.');
                return;
            }
            setEncargadoProfile({
                es_nom: inlineNom.trim(),
                es_ape: inlineApe.trim(),
            });
        }

        await submit(data, {
            onSuccess: async () => {
                clearEncargadoRegisterIntent();
                await refreshAuthSessionAndRedirectHome();
            },
            onBusinessAlreadyExists: () => {
                setShowBusinessExistsModal(true);
            },
            applyFieldErrors: (error) =>
                applyServerErrors(error, form.setError, BUSINESS_SERVER_FIELDS),
        });
    });

    return (
        <>
            <Modal
                isOpen={showBusinessExistsModal}
                closeModal={() => setShowBusinessExistsModal(false)}
                variant="custom"
                icon={<Building className="size-9 sm:size-10" aria-hidden />}
                title="Negocio ya registrado"
                message="Tu negocio ya está creado. Te llevamos al panel."
                primaryAction={{
                    label: 'Ir al panel',
                    onClick: handleExistingBusiness,
                }}
                secondaryAction={{
                    label: 'Cerrar',
                    onClick: () => setShowBusinessExistsModal(false),
                }}
            />

            <AuthLayout
                mobileTitle="Tu negocio"
                mobileSubtitle="Paso 3 de 3 — datos del comercio y sucursal"
                desktopTitle="Tu negocio"
                desktopSubtitle="Paso 3 de 3 — datos del comercio y sucursal"
                brandEyebrow={AUTH_BRAND_COPY.encargadoStep3.eyebrow}
                brandHeadline={[...AUTH_BRAND_COPY.encargadoStep3.headline]}
            >
                <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    Tu comercio se crea activo internamente y pasa por revisión
                    antes de publicarse. Los productos que cargues también
                    requieren moderación.
                </div>

                <form onSubmit={onSubmit} className="flex flex-col gap-4 w-full">
                    {!hasProfile && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FormInput
                                type="text"
                                placeholder="Nombre"
                                icon={<User size={18} />}
                                label="Tu nombre"
                                value={inlineNom}
                                onChange={(event) => setInlineNom(event.target.value)}
                            />
                            <FormInput
                                type="text"
                                placeholder="Apellido"
                                icon={<User size={18} />}
                                label="Tu apellido"
                                value={inlineApe}
                                onChange={(event) => setInlineApe(event.target.value)}
                            />
                        </div>
                    )}

                    <Controller
                        control={form.control}
                        name="negocio.neg_nom"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                type="text"
                                placeholder="Nombre del negocio"
                                icon={<Building size={18} />}
                                label="Nombre del negocio"
                                error={form.errors.negocio?.neg_nom?.message}
                            />
                        )}
                    />

                    <Controller
                        control={form.control}
                        name="sucursal.suc_nom"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                type="text"
                                placeholder="Sucursal Centro"
                                icon={<Building size={18} />}
                                label="Nombre de la sucursal"
                                error={form.errors.sucursal?.suc_nom?.message}
                            />
                        )}
                    />

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <Select
                            variant="form"
                            label="Provincia"
                            icon={<MapPin size={18} />}
                            options={location.provinciaOptions}
                            value={location.selectedProvincia ?? ''}
                            onCustomChange={(value) => {
                                location.setSelectedProvincia(Number(value));
                                form.setValue('sucursal.loc_id', 0, {
                                    shouldValidate: true,
                                });
                            }}
                            placeholder="Seleccioná una provincia"
                        />

                        <Select
                            variant="form"
                            label="Localidad"
                            icon={<MapPin size={18} />}
                            options={location.localidadOptions}
                            value={locId > 0 ? locId : ''}
                            onCustomChange={(value) => {
                                const id = Number(value);
                                location.setSelectedLocalidad(id);
                                form.setValue('sucursal.loc_id', id, {
                                    shouldValidate: true,
                                });
                            }}
                            placeholder="Seleccioná una localidad"
                            disabled={!location.selectedProvincia}
                        />
                    </div>

                    <Controller
                        control={form.control}
                        name="sucursal.suc_dir"
                        render={({ field }) => (
                            <LocationPicker
                                addressLabel="Dirección / ubicación en mapa"
                                value={{
                                    suc_dir: field.value,
                                    suc_lat: form.watch('sucursal.suc_lat') ?? null,
                                    suc_lng: form.watch('sucursal.suc_lng') ?? null,
                                }}
                                error={form.errors.sucursal?.suc_dir?.message}
                                onChange={(next) => {
                                    field.onChange(next.suc_dir);
                                    form.setValue('sucursal.suc_lat', next.suc_lat, {
                                        shouldValidate: true,
                                    });
                                    form.setValue('sucursal.suc_lng', next.suc_lng, {
                                        shouldValidate: true,
                                    });
                                }}
                            />
                        )}
                    />

                    <Controller
                        control={form.control}
                        name="sucursal.suc_cel"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                type="tel"
                                placeholder="1122334455"
                                icon={<Phone size={18} />}
                                label="Celular del comercio"
                                error={form.errors.sucursal?.suc_cel?.message}
                            />
                        )}
                    />

                    <Select
                        variant="form"
                        label="Rubro"
                        icon={<Tag size={18} />}
                        options={rubroOptions}
                        value={rubId > 0 ? rubId : ''}
                        onCustomChange={(value) =>
                            form.setValue('sucursal.rub_id', Number(value), {
                                shouldValidate: true,
                            })
                        }
                        placeholder="Seleccioná un rubro"
                    />

                    <Button
                        {...authPrimary}
                        type="submit"
                        disabled={!canSubmit}
                        loading={isLoading}
                        loadingLabel="Creando negocio..."
                    >
                        Crear negocio y continuar
                    </Button>
                </form>
            </AuthLayout>
        </>
    );
}
