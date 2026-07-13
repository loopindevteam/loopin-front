'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { updateSucursalAction } from '@/actions/encargado/sucursales';
import { useBusinessLookups } from '@/hooks/business/useBusiness';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { useComercioData, COMERCIO_LOADED_EVENT } from '@/hooks/useComercioEncargado';
import { useLocationForm } from '@/hooks/useLocationForm';
import {
    COMMERCE_PAGE,
    commerceFormSchema,
    mapCommerceFormDefaults,
    mapCommerceFormValues,
    type CommerceFormValues,
    type EncargadoSucursalDisplay,
} from '@/lib/business/commerce';
import { unwrapActionResult } from '@/types/api/action-result';

export function useCommerceEditFlow() {
    const router = useRouter();
    const { comercioData, loading } = useComercioData();
    const { canManageBusiness } = useEncargadoCapabilities();
    const [isEditing, setIsEditing] = useState(false);
    const [showRelacionModal, setShowRelacionModal] = useState(false);
    const [pendingValues, setPendingValues] = useState<CommerceFormValues | null>(
        null
    );

    const displayData = comercioData as EncargadoSucursalDisplay | null;
    const { rubros, localidades, provincias } = useBusinessLookups(canManageBusiness);
    const location = useLocationForm();

    const form = useForm<CommerceFormValues>({
        resolver: zodResolver(commerceFormSchema),
        defaultValues: mapCommerceFormDefaults(displayData),
    });

    useEffect(() => {
        if (!isEditing) {
            form.reset(mapCommerceFormDefaults(displayData));
        }
    }, [displayData, form, isEditing]);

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

    const refreshComercioCache = useCallback(() => {
        localStorage.removeItem('comercio_encargado_data');
        window.dispatchEvent(new CustomEvent(COMERCIO_LOADED_EVENT));
    }, []);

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
            router.refresh();
        },
        [refreshComercioCache, router, updateMutation]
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
            toast.error(
                error instanceof Error ? error.message : COMMERCE_PAGE.saveError
            );
        }
    });

    const confirmRelacionUpdate = useCallback(
        async (actualizacion_masiva_productos: boolean) => {
            if (!pendingValues) return;
            try {
                await submitUpdate(pendingValues, actualizacion_masiva_productos);
            } catch (error) {
                toast.error(
                    error instanceof Error ? error.message : COMMERCE_PAGE.saveError
                );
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
        confirmRelacionUpdate,
        cancelEdit,
        isSaving: updateMutation.isPending,
        missingPrefillHint: COMMERCE_PAGE.missingPrefillHint,
    };
}
