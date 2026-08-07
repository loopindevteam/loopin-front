'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { updateSucursalAction } from '@/actions/encargado/sucursales';
import { useBusinessLookups } from '@/hooks/business/useBusiness';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { useComercioData } from '@/hooks/useComercioEncargado';
import { useLocationForm } from '@/hooks/useLocationForm';
import {
    COMMERCE_PAGE,
    commerceFormSchema,
    mapCommerceFormDefaults,
    mapCommerceFormValues,
    type CommerceFormValues,
    type EncargadoSucursalDisplay,
} from '@/lib/business/commerce';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { unwrapActionResult } from '@/types/api/action-result';
import { ApiDomainError } from '@/types/api/domain-error';

export function useCommerceEditFlow() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { comercioData, loading, refetchComercio } = useComercioData();
    const { canManageBusiness } = useEncargadoCapabilities();
    const [isEditing, setIsEditing] = useState(false);
    const [showRelacionModal, setShowRelacionModal] = useState(false);
    const [pendingValues, setPendingValues] = useState<CommerceFormValues | null>(
        null
    );
    const locationHydratedRef = useRef(false);

    const displayData = comercioData as EncargadoSucursalDisplay | null;
    const { rubros, localidades, provincias } = useBusinessLookups(canManageBusiness);
    const {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        canSelectLocalidad,
    } = useLocationForm();

    const location = {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        canSelectLocalidad,
    };

    const form = useForm<CommerceFormValues>({
        resolver: zodResolver(commerceFormSchema),
        defaultValues: mapCommerceFormDefaults(displayData),
    });

    useEffect(() => {
        if (!isEditing) {
            form.reset(mapCommerceFormDefaults(displayData));
        }
    }, [displayData, form, isEditing]);

    useEffect(() => {
        if (!isEditing) {
            locationHydratedRef.current = false;
            return;
        }
        if (locationHydratedRef.current || !displayData?.pro_id) return;
        setSelectedProvincia(displayData.pro_id);
        if (displayData.loc_id) {
            setSelectedLocalidad(displayData.loc_id);
        }
        locationHydratedRef.current = true;
    }, [
        displayData?.loc_id,
        displayData?.pro_id,
        isEditing,
        setSelectedLocalidad,
        setSelectedProvincia,
    ]);

    const rubroOptions = useMemo(
        () =>
            rubros.data?.rubros.map((rubro) => ({
                value: rubro.rub_id,
                label: rubro.rub_nom,
            })) ?? [],
        [rubros.data]
    );

    const updateMutation = useMutation({
        mutationFn: async (input: {
            values: CommerceFormValues;
            actualizacion_masiva_productos?: boolean;
        }) =>
            unwrapActionResult(
                await updateSucursalAction(
                    mapCommerceFormValues(input.values, {
                        actualizacion_masiva_productos:
                            input.actualizacion_masiva_productos,
                    })
                )
            ),
        retry: false,
    });

    const refreshComercioCache = useCallback(async () => {
        await refetchComercio();
    }, [refetchComercio]);

    const resolveSaveError = (error: unknown): string => {
        if (error instanceof ApiDomainError) {
            const code =
                error.detail &&
                typeof error.detail === 'object' &&
                typeof (error.detail as { code?: unknown }).code === 'string'
                    ? (error.detail as { code: string }).code
                    : null;

            if (code === 'LOCATION_FIELDS_REQUIRED') {
                return 'Si modificás la ubicación, enviá dirección, latitud y longitud juntas.';
            }
            if (code === 'COORDINATES_CANNOT_BE_CLEARED') {
                return 'No se pueden borrar las coordenadas una vez cargadas. Actualizá el pin con una nueva ubicación.';
            }
            if (code === 'COORDINATES_PAIR_REQUIRED') {
                return 'Latitud y longitud deben enviarse juntas.';
            }
            if (code === 'INVALID_ADDRESS') {
                return 'La dirección del pin no es válida.';
            }
            if (code === 'INVALID_LATITUDE') {
                return 'La latitud no es válida.';
            }
            if (code === 'INVALID_LONGITUDE') {
                return 'La longitud no es válida.';
            }
            if (
                error.status === 400 &&
                /solicitud|revisi[oó]n/i.test(error.message)
            ) {
                return COMMERCE_PAGE.pendingReviewError;
            }
            return error.message;
        }
        if (error instanceof Error) return error.message;
        return COMMERCE_PAGE.saveError;
    };

    const submitUpdate = useCallback(
        async (
            values: CommerceFormValues,
            actualizacion_masiva_productos?: boolean
        ) => {
            await updateMutation.mutateAsync({ values, actualizacion_masiva_productos });
            toast.success(COMMERCE_PAGE.saveSuccess);
            setIsEditing(false);
            setShowRelacionModal(false);
            setPendingValues(null);
            refreshComercioCache();
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: businessQueryKeys.publication.requests(),
                }),
                queryClient.invalidateQueries({
                    queryKey: businessQueryKeys.business.compliance(),
                }),
                queryClient.invalidateQueries({
                    queryKey: ['sucursal-encargado'],
                }),
            ]);
            router.refresh();
        },
        [queryClient, refreshComercioCache, router, updateMutation]
    );

    const handleSave = form.handleSubmit(async (values) => {
        const originalRelacion = Number(displayData?.suc_relacion_puntos);
        const relacionChanged =
            Number.isFinite(originalRelacion) &&
            originalRelacion > 0 &&
            values.suc_relacion_puntos !== originalRelacion;

        if (relacionChanged) {
            setPendingValues(values);
            setShowRelacionModal(true);
            return;
        }

        try {
            await submitUpdate(values);
        } catch (error) {
            toast.error(resolveSaveError(error));
        }
    });

    const confirmRelacionUpdate = useCallback(
        async (actualizacion_masiva_productos: boolean) => {
            if (!pendingValues) return;
            try {
                await submitUpdate(pendingValues, actualizacion_masiva_productos);
            } catch (error) {
                toast.error(resolveSaveError(error));
            }
        },
        [pendingValues, submitUpdate]
    );

    const cancelEdit = useCallback(() => {
        form.reset(mapCommerceFormDefaults(displayData));
        setIsEditing(false);
        setShowRelacionModal(false);
        setPendingValues(null);
    }, [displayData, form]);

    const saveForUnsavedGuard = useCallback(async () => {
        let saved = false;
        await form.handleSubmit(async (values) => {
            const originalRelacion = Number(displayData?.suc_relacion_puntos);
            const relacionChanged =
                Number.isFinite(originalRelacion) &&
                originalRelacion > 0 &&
                values.suc_relacion_puntos !== originalRelacion;

            if (relacionChanged) {
                setPendingValues(values);
                setShowRelacionModal(true);
                throw new Error('RELACION_CONFIRM_REQUIRED');
            }

            await submitUpdate(values);
            saved = true;
        })();
        if (!saved) {
            throw new Error('VALIDATION_FAILED');
        }
    }, [displayData?.suc_relacion_puntos, form, submitUpdate]);

    const lookupsLoading =
        rubros.isLoading || localidades.isLoading || provincias.isLoading;

    return {
        form,
        displayData,
        loading,
        isEditing,
        setIsEditing,
        canEdit: canManageBusiness,
        rubroOptions,
        location,
        lookupsLoading,
        showRelacionModal,
        setShowRelacionModal,
        handleSave,
        saveForUnsavedGuard,
        confirmRelacionUpdate,
        cancelEdit,
        isSaving: updateMutation.isPending,
    };
}
