'use client';

import { useState } from 'react';
import { Controller } from 'react-hook-form';
import {
    Eye,
    EyeOff,
    KeyRound,
    Lock,
    Mail,
    Phone,
    RefreshCw,
    User,
} from 'lucide-react';
import Input from '@/components/ui/inputs/Input';
import Alert from '@/components/ui/Alert';
import StaffRoleSelector from './StaffRoleSelector';
import {
    STAFF_FORM,
    generateStaffPassword,
    STAFF_SERVER_FIELDS,
    type StaffLimitGate,
} from '@/lib/business/staff';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';
import { useCreateStaffForm } from '@/hooks/staff/useCreateStaffForm';
import type { StaffFormValues } from '@/lib/business/staff';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

interface CreateStaffFormProps {
    limitGate: StaffLimitGate;
    isSubmitting: boolean;
    submitError: string | null;
    onSubmit: (values: StaffFormValues) => Promise<void>;
    onCancel?: () => void;
}

const iconBtnClass =
    'flex size-7 items-center justify-center text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-action-primary)] disabled:opacity-40';

export default function CreateStaffForm({
    limitGate,
    isSubmitting,
    submitError,
    onSubmit,
    onCancel,
}: CreateStaffFormProps) {
    const form = useCreateStaffForm();
    const [showPassword, setShowPassword] = useState(false);
    const disabled = !limitGate.canCreate || isSubmitting;
    const ph = STAFF_FORM.placeholders;
    const passwordType = showPassword ? 'text' : 'password';

    const handleGeneratePassword = () => {
        const password = generateStaffPassword();
        form.setValue('usu_password', password, { shouldValidate: true });
        form.setValue('confirmPassword', password, { shouldValidate: true });
        setShowPassword(true);
    };

    return (
        <form
            onSubmit={form.handleSubmit(async (values) => {
                try {
                    await onSubmit(values);
                } catch (error) {
                    // El flujo ya dejó el aviso general; acá se marcan los campos.
                    applyServerErrors(error, form.setError, STAFF_SERVER_FIELDS);
                }
            })}
            className="flex min-h-0 flex-1 flex-col"
        >
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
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

                <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                        label="Nombre"
                        variant="desktop"
                        compact
                        placeholder={ph.es_nom}
                        icon={<User size={16} />}
                        {...form.register('es_nom')}
                        error={form.errors.es_nom?.message}
                        disabled={disabled}
                    />
                    <Input
                        label="Apellido"
                        variant="desktop"
                        compact
                        placeholder={ph.es_ape}
                        icon={<User size={16} />}
                        {...form.register('es_ape')}
                        error={form.errors.es_ape?.message}
                        disabled={disabled}
                    />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                        label="Email"
                        variant="desktop"
                        compact
                        type="email"
                        placeholder={ph.usu_mail}
                        icon={<Mail size={16} />}
                        {...form.register('usu_mail')}
                        error={form.errors.usu_mail?.message}
                        disabled={disabled}
                    />
                    <Input
                        label="Celular (opcional)"
                        variant="desktop"
                        compact
                        placeholder={ph.usu_cel}
                        icon={<Phone size={16} />}
                        {...form.register('usu_cel')}
                        error={form.errors.usu_cel?.message}
                        disabled={disabled}
                    />
                </div>

                <div className="space-y-2">
                    <div className="grid gap-3 sm:grid-cols-2 sm:items-start">
                        <Input
                            label="Contraseña"
                            variant="desktop"
                            compact
                            type={passwordType}
                            autoComplete="new-password"
                            placeholder={ph.usu_password}
                            icon={<Lock size={16} />}
                            {...form.register('usu_password')}
                            error={form.errors.usu_password?.message}
                            disabled={disabled}
                            suffix={
                                <div className="flex items-center gap-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        disabled={disabled}
                                        title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                                        aria-label={
                                            showPassword ? 'Ocultar contraseña' : 'Ver contraseña'
                                        }
                                        className={cn(iconBtnClass, PANEL_CONTROL_RADIUS)}
                                    >
                                        {showPassword ? (
                                            <EyeOff size={15} aria-hidden />
                                        ) : (
                                            <Eye size={15} aria-hidden />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleGeneratePassword}
                                        disabled={disabled}
                                        title={STAFF_FORM.generatePassword}
                                        aria-label={STAFF_FORM.generatePassword}
                                        className={cn(iconBtnClass, PANEL_CONTROL_RADIUS)}
                                    >
                                        <RefreshCw size={15} aria-hidden />
                                    </button>
                                </div>
                            }
                        />
                        <Input
                            label={STAFF_FORM.confirmPassword}
                            variant="desktop"
                            compact
                            type={passwordType}
                            autoComplete="new-password"
                            placeholder={ph.confirmPassword}
                            icon={<KeyRound size={16} />}
                            {...form.register('confirmPassword')}
                            error={form.errors.confirmPassword?.message}
                            disabled={disabled}
                            suffix={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    disabled={disabled}
                                    title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                                    aria-label={
                                        showPassword ? 'Ocultar contraseña' : 'Ver contraseña'
                                    }
                                    className={cn(iconBtnClass, PANEL_CONTROL_RADIUS)}
                                >
                                    {showPassword ? (
                                        <EyeOff size={15} aria-hidden />
                                    ) : (
                                        <Eye size={15} aria-hidden />
                                    )}
                                </button>
                            }
                        />
                    </div>
                    <p className="text-xs text-[var(--lp-color-text-secondary)]">
                        {STAFF_FORM.passwordHint}
                    </p>
                </div>

                {submitError ? (
                    <Alert variant="danger" title="No pudimos crear el usuario">
                        {submitError}
                    </Alert>
                ) : null}
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)]/60 px-4 py-3 sm:px-5">
                {onCancel ? (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className={panelToolbarBtnClass('quiet')}
                    >
                        Cancelar
                    </button>
                ) : null}
                <button
                    type="submit"
                    disabled={disabled || !form.isValid}
                    className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                >
                    {isSubmitting ? STAFF_FORM.submitting : STAFF_FORM.submit}
                </button>
            </div>
        </form>
    );
}
