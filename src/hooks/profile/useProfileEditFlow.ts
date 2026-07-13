'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { updateEncargadoProfileAction } from '@/actions/encargado/sucursales';
import { useBusinessContext } from '@/hooks/business/useBusiness';
import { useLocationForm } from '@/hooks/useLocationForm';
import { useUserProfile } from '@/hooks/userProfile';
import { PROFILE_PAGE, profileFormSchema, type ProfileFormValues } from '@/lib/business/profile';
import { unwrapActionResult } from '@/types/api/action-result';

export function useProfileEditFlow() {
    const router = useRouter();
    const { userData, isLoading, username, email, dni, localidadId } = useUserProfile();
    const { data: businessContext } = useBusinessContext();
    const location = useLocationForm();
    const [isEditing, setIsEditing] = useState(false);

    const encargado = businessContext?.encargado;
    const displayName = encargado
        ? `${encargado.es_nom} ${encargado.es_ape}`.trim()
        : username;

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            usu_cel: userData?.usu_cel ?? '',
            usu_loc_id: localidadId > 0 ? localidadId : 0,
        },
    });

    useEffect(() => {
        if (!isEditing) {
            form.reset({
                usu_cel: userData?.usu_cel ?? '',
                usu_loc_id: localidadId > 0 ? localidadId : 0,
            });
        }
    }, [form, isEditing, localidadId, userData?.usu_cel]);

    const updateMutation = useMutation({
        mutationFn: async (values: ProfileFormValues) =>
            unwrapActionResult(
                await updateEncargadoProfileAction({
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
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : PROFILE_PAGE.saveError
            );
        }
    });

    const cancelEdit = useCallback(() => {
        form.reset({
            usu_cel: userData?.usu_cel ?? '',
            usu_loc_id: localidadId > 0 ? localidadId : 0,
        });
        setIsEditing(false);
    }, [form, localidadId, userData?.usu_cel]);

    return {
        form,
        isLoading,
        isEditing,
        setIsEditing,
        displayName,
        email,
        dni,
        username,
        location,
        handleSave,
        cancelEdit,
        isSaving: updateMutation.isPending,
    };
}
