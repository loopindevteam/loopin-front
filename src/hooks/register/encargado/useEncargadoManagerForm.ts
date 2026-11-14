"use client";

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { encargadoManagerFormSchema } from '@/types/domain/encargado-register';
import type { EncargadoManagerFormValues } from '@/types/domain/encargado-register';

export function useEncargadoManagerForm() {
    const form = useForm<EncargadoManagerFormValues>({
        resolver: zodResolver(encargadoManagerFormSchema),
        defaultValues: {
            es_nom: '',
            es_ape: '',
            usu_cel: '',
            usu_doc_tipo: 'cuil',
            usu_dni: '',
            usu_loc_id: 9999,
            acceptedTerms: false,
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
