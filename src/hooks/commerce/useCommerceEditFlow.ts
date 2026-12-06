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
    resolveCommerceSaveError,
    mapCommerceFormDefaults,
    mapCommerceFormValues,
    type CommerceFormValues,
    type EncargadoSucursalDisplay,
} from '@/lib/business/commerce';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { unwrapActionResult } from '@/types/api/action-result';

export function useCommerceEditFlow() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { comercioData, loading, refetchComercio } = useComercioData();
    const { canManageBusiness } = useEncargadoCapabilities();
    const [isEditing, setIsEditing] = useState(false);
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
        mutationFn: async (input: { values: CommerceFormValues }) =>
            unwrapActionResult(
                await updateSucursalAction(mapCommerceFormValues(input.values))
            ),
        retry: false,
    });

    const refreshComercioCache = useCallback(async () => {
        await refetchComercio();
    }, [refetchComercio]);

    const submitUpdate = useCallback(
        async (values: CommerceFormValues) => {
            await updateMutation.mutateAsync({ values });
            toast.success(COMMERCE_PAGE.saveSuccess);
            setIsEditing(false);
            await refreshComercioCache();
            await Promise.all([
                queryClient.refetchQueries({
                    queryKey: businessQueryKeys.publication.requests(),
                }),
                queryClient.refetchQueries({
                    queryKey: businessQueryKeys.business.compliance(),
                }),
                queryClient.refetchQueries({
                    queryKey: ['sucursal-encargado'],
                }),
            ]);
            router.refresh();
        },
        [queryClient, refreshComercioCache, router, updateMutation]
    );

    const handleSave = form.handleSubmit(async (values) => {
        try {
            await submitUpdate(values);
        } catch (error) {
            toast.error(resolveCommerceSaveError(error));
        }
    });

    const cancelEdit = useCallback(() => {
        form.reset(mapCommerceFormDefaults(displayData));
        setIsEditing(false);
    }, [displayData, form]);

    const saveForUnsavedGuard = useCallback(async () => {
        let saved = false;
        await form.handleSubmit(async (values) => {
            await submitUpdate(values);
            saved = true;
        })();
        if (!saved) {
            throw new Error('VALIDATION_FAILED');
        }
    }, [form, submitUpdate]);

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
        handleSave,
        saveForUnsavedGuard,
        cancelEdit,
        isSaving: updateMutation.isPending,
    };
}
