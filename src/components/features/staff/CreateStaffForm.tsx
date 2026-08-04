'use client';

import { Controller } from 'react-hook-form';
import Button from '@/components/ui/buttons/Button';
import FormInput from '@/components/ui/inputs/FormInput';
import ErrorMessage from '@/components/ui/ErrorMessage';
import StaffRoleSelector from './StaffRoleSelector';
import {
    STAFF_FORM,
    generateStaffPassword,
    type StaffLimitGate,
} from '@/lib/business/staff';
import { useCreateStaffForm } from '@/hooks/staff/useCreateStaffForm';
import type { StaffFormValues } from '@/lib/business/staff';

interface CreateStaffFormProps {
    limitGate: StaffLimitGate;
    isSubmitting: boolean;
    submitError: string | null;
    onSubmit: (values: StaffFormValues) => Promise<void>;
}

export default function CreateStaffForm({
    limitGate,
    isSubmitting,
    submitError,
    onSubmit,
}: CreateStaffFormProps) {
    const form = useCreateStaffForm();
    const disabled = !limitGate.canCreate || isSubmitting;
    const ph = STAFF_FORM.placeholders;

    const handleGeneratePassword = () => {
        const password = generateStaffPassword();
        form.setValue('usu_password', password, { shouldValidate: true });
        form.setValue('confirmPassword', password, { shouldValidate: true });
    };

    return (
        <form
            onSubmit={form.handleSubmit(async (values) => {
                await onSubmit(values);
            })}
            className="space-y-5"
        >
            <Controller
                control={form.control}
                name="tip_id"
                render={({ field }) => (
                    <StaffRoleSelector
                        value={field.value}
                        onChange={field.onChange}
                        disabled={disabled}
                    />
                )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                    label="Nombre"
                    placeholder={ph.es_nom}
                    {...form.register('es_nom')}
                    error={form.errors.es_nom?.message}
                    disabled={disabled}
                />
                <FormInput
                    label="Apellido"
                    placeholder={ph.es_ape}
                    {...form.register('es_ape')}
                    error={form.errors.es_ape?.message}
                    disabled={disabled}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                    label="Nombre de usuario"
                    placeholder={ph.usu_username}
                    {...form.register('usu_username')}
                    error={form.errors.usu_username?.message}
                    disabled={disabled}
                />
                <FormInput
                    label="Email"
                    type="email"
                    placeholder={ph.usu_mail}
                    {...form.register('usu_mail')}
                    error={form.errors.usu_mail?.message}
                    disabled={disabled}
                />
            </div>

            <FormInput
                label="Celular (opcional)"
                placeholder={ph.usu_cel}
                {...form.register('usu_cel')}
                error={form.errors.usu_cel?.message}
                disabled={disabled}
            />

            <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
                <div className="space-y-2">
                    <FormInput
                        label="Contraseña"
                        type="password"
                        autoComplete="new-password"
                        placeholder={ph.usu_password}
                        {...form.register('usu_password')}
                        error={form.errors.usu_password?.message}
                        helpText={STAFF_FORM.passwordHint}
                        disabled={disabled}
                    />
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleGeneratePassword}
                        disabled={disabled}
                    >
                        {STAFF_FORM.generatePassword}
                    </Button>
                </div>
                <FormInput
                    label={STAFF_FORM.confirmPassword}
                    type="password"
                    autoComplete="new-password"
                    placeholder={ph.confirmPassword}
                    {...form.register('confirmPassword')}
                    error={form.errors.confirmPassword?.message}
                    disabled={disabled}
                />
            </div>

            {submitError ? <ErrorMessage error={submitError} /> : null}

            <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={isSubmitting}
                loadingLabel={STAFF_FORM.submitting}
                disabled={disabled || !form.isValid}
            >
                {STAFF_FORM.submit}
            </Button>
        </form>
    );
}
