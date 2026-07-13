'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    staffFormDefaultValues,
    staffFormSchema,
    type StaffFormValues,
} from '@/lib/business/staff';

export function useCreateStaffForm() {
    const form = useForm<StaffFormValues>({
        resolver: zodResolver(staffFormSchema),
        defaultValues: staffFormDefaultValues,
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
        reset: form.reset,
    };
}
