"use client";

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { encargadoBusinessFormSchema } from '@/types/domain/encargado-register';
import type { EncargadoBusinessFormValues } from '@/types/domain/encargado-register';

export function useEncargadoBusinessForm() {
    const form = useForm<EncargadoBusinessFormValues>({
        resolver: zodResolver(encargadoBusinessFormSchema),
        defaultValues: {
            negocio: { neg_nom: '' },
            sucursal: {
                suc_nom: '',
                suc_dir: '',
                suc_cel: '',
                rub_id: 0,
                loc_id: 0,
                suc_lat: null,
                suc_lng: null,
            },
        },
        mode: 'onChange',
    });

    return {
        ...form,
        register: form.register,
        control: form.control,
        handleSubmit: form.handleSubmit,
        errors: form.formState.errors,
        isValid: form.formState.isValid,
        watch: form.watch,
        setValue: form.setValue,
    };
}
