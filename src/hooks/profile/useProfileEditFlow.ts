'use client';

import { useCallback, useEffect, useState } from 'react';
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
        localidades,
        canSelectLocalidad,
        isLoading: locationLoading,
    } = useLocationForm();
    const [isEditing, setIsEditing] = useState(false);

    const location = {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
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
        if (!isEditing || localidadId <= 0) return;
        const loc = localidades.find((item) => item.loc_id === localidadId);
        if (!loc) return;
        if (selectedProvincia !== loc.pro_id) {
            setSelectedProvincia(loc.pro_id);
            return;
        }
        if (selectedLocalidad !== loc.loc_id) {
            setSelectedLocalidad(loc.loc_id);
        }
    }, [
        isEditing,
        localidadId,
        localidades,
        selectedLocalidad,
        selectedProvincia,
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
            toast.error(
                error instanceof Error ? error.message : PROFILE_PAGE.saveError
            );
        }
    });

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
        cancelEdit,
        isSaving: updateMutation.isPending,
    };
}
