'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { updateEncargadoProfileAction } from '@/actions/encargado/sucursales';
import { useBusinessContext } from '@/hooks/business/useBusiness';
import { useLocationForm } from '@/hooks/useLocationForm';
import { useUserProfile } from '@/hooks/userProfile';
import { PROFILE_PAGE, profileFormSchema, type ProfileFormValues } from '@/lib/business/profile';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { unwrapActionResult } from '@/types/api/action-result';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';

/** El back nombra los campos igual que el formulario. */
const PROFILE_SERVER_FIELDS = {
    usu_nombre: 'usu_nombre',
    usu_apellido: 'usu_apellido',
    usu_cel: 'usu_cel',
    usu_loc_id: 'usu_loc_id',
} as const;

export function useProfileEditFlow() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { userData, isLoading, username, email, dni, localidadId } = useUserProfile();
    const { data: businessContext } = useBusinessContext();
    const {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        provincias,
        localidades,
        canSelectLocalidad,
        isLoading: locationLoading,
    } = useLocationForm();
    const [isEditing, setIsEditing] = useState(false);
    const locationHydratedRef = useRef(false);

    const location = {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        provincias,
        localidades,
        canSelectLocalidad,
        isLoading: locationLoading,
    };

    const encargado = businessContext?.encargado;

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            usu_nombre: encargado?.es_nom ?? '',
            usu_apellido: encargado?.es_ape ?? '',
            usu_cel: userData?.usu_cel ?? '',
            usu_loc_id: localidadId > 0 ? localidadId : 0,
        },
    });

    useEffect(() => {
        if (!isEditing) {
            form.reset({
                usu_nombre: encargado?.es_nom ?? '',
                usu_apellido: encargado?.es_ape ?? '',
                usu_cel: userData?.usu_cel ?? '',
                usu_loc_id: localidadId > 0 ? localidadId : 0,
            });
        }
    }, [
        encargado?.es_ape,
        encargado?.es_nom,
        form,
        isEditing,
        localidadId,
        userData?.usu_cel,
    ]);

    useEffect(() => {
        if (!isEditing) {
            locationHydratedRef.current = false;
            return;
        }
        if (locationHydratedRef.current || localidadId <= 0) return;
        const loc = localidades.find((item) => item.loc_id === localidadId);
        if (!loc) return;
        setSelectedProvincia(loc.pro_id);
        setSelectedLocalidad(loc.loc_id);
        locationHydratedRef.current = true;
    }, [
        isEditing,
        localidadId,
        localidades,
        setSelectedLocalidad,
        setSelectedProvincia,
    ]);

    const updateMutation = useMutation({
        mutationFn: async (values: ProfileFormValues) =>
            unwrapActionResult(
                await updateEncargadoProfileAction({
                    usu_nombre: values.usu_nombre.trim(),
                    usu_apellido: values.usu_apellido.trim(),
                    usu_cel: values.usu_cel.trim(),
                    usu_loc_id: values.usu_loc_id,
                })
            ),
        retry: false,
    });

    const handleSave = form.handleSubmit(async (values) => {
        try {
            await updateMutation.mutateAsync(values);
            toast.success(PROFILE_PAGE.saveSuccess);
            setIsEditing(false);
            await queryClient.invalidateQueries({
                queryKey: businessQueryKeys.business.context(),
            });
            router.refresh();
        } catch (error) {
            // Si el back marcó un dato, el formulario lo muestra: sin toast.
            if (!applyServerErrors(error, form.setError, PROFILE_SERVER_FIELDS)) {
                toast.error(
                    error instanceof Error ? error.message : PROFILE_PAGE.saveError
                );
            }
            throw error;
        }
    });

    const saveForUnsavedGuard = useCallback(async () => {
        let saved = false;
        try {
            await form.handleSubmit(async (values) => {
                await updateMutation.mutateAsync(values);
                toast.success(PROFILE_PAGE.saveSuccess);
                setIsEditing(false);
                await queryClient.invalidateQueries({
                    queryKey: businessQueryKeys.business.context(),
                });
                router.refresh();
                saved = true;
            })();
        } catch (error) {
            // El diálogo de cambios sin guardar tapa el formulario: el toast
            // sale siempre, además de marcar el campo.
            applyServerErrors(error, form.setError, PROFILE_SERVER_FIELDS);
            toast.error(
                error instanceof Error ? error.message : PROFILE_PAGE.saveError
            );
            throw error;
        }
        if (!saved) {
            throw new Error('VALIDATION_FAILED');
        }
    }, [form, queryClient, router, updateMutation]);

    const cancelEdit = useCallback(() => {
        form.reset({
            usu_nombre: encargado?.es_nom ?? '',
            usu_apellido: encargado?.es_ape ?? '',
            usu_cel: userData?.usu_cel ?? '',
            usu_loc_id: localidadId > 0 ? localidadId : 0,
        });
        setIsEditing(false);
    }, [encargado?.es_ape, encargado?.es_nom, form, localidadId, userData?.usu_cel]);

    return {
        form,
        isLoading,
        isEditing,
        setIsEditing,
        email,
        dni,
        username,
        location,
        handleSave,
        saveForUnsavedGuard,
        cancelEdit,
        isSaving: updateMutation.isPending,
    };
}
