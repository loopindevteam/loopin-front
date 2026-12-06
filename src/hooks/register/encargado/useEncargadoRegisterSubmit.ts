"use client";

import { useState } from 'react';
import toast from 'react-hot-toast';
import { registerManagerAction } from '@/actions/business-features/business';
import { generateBusinessAction } from '@/actions/business-features/business';
import { unwrapActionResult } from '@/types/api/action-result';
import { applySyncedSessionToStore } from '@/lib/auth/applySyncedSession';
import {
    clearEncargadoSetupStatusCache,
    isEncargadoBusinessAlreadyExistsError,
} from '@/lib/auth/encargadoSetup';
import { syncServerSession } from '@/lib/auth/syncServerSession';
import type { BusinessGenerationRequest } from '@/types/domain/business';
import type {
    EncargadoBusinessFormValues,
    EncargadoManagerFormValues,
    EncargadoProfile,
} from '@/types/domain/encargado-register';
import { useEncargadoRegisterDraft } from '@/context/EncargadoRegisterContext';
import { useAuthStore } from '@/stores/useAuthStore';
import { generateUsernameFromName } from '@/lib/auth/generateUsername';

const ENCARGADO_PROFILE_STORAGE_KEY = 'loopin_encargado_profile';

export function readEncargadoProfileFromStorage(): EncargadoProfile | null {
    if (typeof window === 'undefined') return null;
    const raw = sessionStorage.getItem(ENCARGADO_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as EncargadoProfile;
        if (parsed.es_nom && parsed.es_ape) return parsed;
    } catch {
        return null;
    }
    return null;
}

export function useEncargadoManagerSubmit() {
    const [isLoading, setIsLoading] = useState(false);
    const { setManagerDraft, setEncargadoProfile, markManagerRegistered } =
        useEncargadoRegisterDraft();

    const submit = async (
        formData: EncargadoManagerFormValues,
        onSuccess: () => void,
        options?: {
            profileOnly?: boolean;
            tycVersion?: string;
            /** Marca en el formulario los datos que rechazó el back; `true` si marcó todos. */
            applyFieldErrors?: (error: unknown) => boolean;
        }
    ) => {
        setIsLoading(true);
        const toastId = toast.loading(
            options?.profileOnly ? 'Guardando datos...' : 'Registrando encargado...'
        );

        const {
            es_nom,
            es_ape,
            acceptedTerms: _acceptedTerms,
            usu_doc_tipo: _docTipo,
            ...rest
        } = formData;

        try {
            if (!options?.profileOnly) {
                const tycVersion = options?.tycVersion?.trim();
                if (!tycVersion) {
                    throw new Error(
                        'No se pudo obtener la versión de los Términos y Condiciones'
                    );
                }
                const managerRequest = {
                    ...rest,
                    usu_username: generateUsernameFromName(es_nom, es_ape),
                    tyc_version: tycVersion,
                };
                const result = await registerManagerAction(managerRequest);
                unwrapActionResult(result);
                setManagerDraft(managerRequest);
                markManagerRegistered();

                const store = useAuthStore.getState();
                const token = store.getToken();
                if (token) {
                    clearEncargadoSetupStatusCache();
                    const sync = await syncServerSession({ token });
                    applySyncedSessionToStore(
                        store,
                        token,
                        sync,
                        store.getUser()
                    );
                }
            }

            setEncargadoProfile({ es_nom, es_ape });
            toast.success(
                options?.profileOnly
                    ? 'Datos guardados correctamente'
                    : 'Encargado registrado correctamente',
                { id: toastId }
            );
            onSuccess();
        } catch (error: unknown) {
            if (options?.applyFieldErrors?.(error)) {
                // El formulario marca cada dato: no hace falta repetirlo en un toast.
                toast.dismiss(toastId);
                throw error;
            }
            const message =
                error instanceof Error ? error.message : 'Error al registrar encargado';
            toast.error(message, { id: toastId });
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { submit, isLoading };
}

export function useEncargadoBusinessSubmit() {
    const [isLoading, setIsLoading] = useState(false);
    const { draft, setBusinessDraft } = useEncargadoRegisterDraft();

    const submit = async (
        formData: EncargadoBusinessFormValues,
        callbacks: {
            onSuccess: () => void;
            onBusinessAlreadyExists?: () => void;
            /** Marca en el formulario los datos que rechazó el back; `true` si marcó todos. */
            applyFieldErrors?: (error: unknown) => boolean;
        }
    ) => {
        const profile =
            draft.encargadoProfile ?? readEncargadoProfileFromStorage();

        if (!profile) {
            toast.error('Faltan tus datos de nombre y apellido. Volvé al paso 2.');
            return;
        }

        const hasCoords =
            typeof formData.sucursal.suc_lat === 'number' &&
            typeof formData.sucursal.suc_lng === 'number';

        const request: BusinessGenerationRequest = {
            negocio: formData.negocio,
            sucursal: {
                suc_nom: formData.sucursal.suc_nom,
                suc_dir: formData.sucursal.suc_dir,
                suc_cel: formData.sucursal.suc_cel,
                rub_id: formData.sucursal.rub_id,
                loc_id: formData.sucursal.loc_id,
                ...(hasCoords
                    ? {
                          suc_lat: formData.sucursal.suc_lat!,
                          suc_lng: formData.sucursal.suc_lng!,
                      }
                    : {}),
            },
            encargado: {
                es_nom: profile.es_nom,
                es_ape: profile.es_ape,
            },
        };

        setIsLoading(true);
        const toastId = toast.loading('Creando negocio y sucursal...');

        try {
            const result = await generateBusinessAction(request);
            const response = unwrapActionResult(result);
            setBusinessDraft(request);
            clearEncargadoSetupStatusCache();
            toast.success(response.mensaje, { id: toastId });
            callbacks.onSuccess();
        } catch (error: unknown) {
            if (isEncargadoBusinessAlreadyExistsError(error)) {
                clearEncargadoSetupStatusCache();
                toast.dismiss(toastId);
                callbacks.onBusinessAlreadyExists?.();
                return;
            }

            if (callbacks.applyFieldErrors?.(error)) {
                toast.dismiss(toastId);
                throw error;
            }

            const message =
                error instanceof Error ? error.message : 'Error al crear el negocio';
            toast.error(message, { id: toastId });
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return { submit, isLoading };
}
