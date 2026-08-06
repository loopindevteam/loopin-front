"use client";

import { User, Hash, Calendar } from "lucide-react";
import { Controller, type Control, type FieldErrors } from "react-hook-form";
import FormInput from "@/components/ui/inputs/FormInput";
import Button from "@/components/ui/buttons/Button";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import type { OnboardingData } from "@/hooks/useOnboardingHooks";

export function NombreApellidoFields({
    control,
    errors,
}: {
    control: Control<OnboardingData>;
    errors: FieldErrors<OnboardingData>;
}) {
    return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Controller
                control={control}
                name="nombre"
                render={({ field }) => (
                    <FormInput
                        {...field}
                        type="text"
                        placeholder="Tu nombre"
                        icon={<User size={18} />}
                        label="Nombre"
                        error={errors.nombre?.message}
                    />
                )}
            />
            <Controller
                control={control}
                name="apellido"
                render={({ field }) => (
                    <FormInput
                        {...field}
                        type="text"
                        placeholder="Tu apellido"
                        icon={<User size={18} />}
                        label="Apellido"
                        error={errors.apellido?.message}
                    />
                )}
            />
        </div>
    );
}

export function DniFields({
    control,
    errors,
}: {
    control: Control<OnboardingData>;
    errors: FieldErrors<OnboardingData>;
}) {
    return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Controller
                control={control}
                name="dni"
                render={({ field }) => (
                    <FormInput
                        {...field}
                        type="text"
                        placeholder="12345678"
                        icon={<Hash size={18} />}
                        label="DNI"
                        error={errors.dni?.message}
                    />
                )}
            />
            <Controller
                control={control}
                name="dniConfirmacion"
                render={({ field }) => (
                    <FormInput
                        {...field}
                        type="text"
                        placeholder="12345678"
                        icon={<Hash size={18} />}
                        label="Confirmar DNI"
                        error={errors.dniConfirmacion?.message}
                    />
                )}
            />
        </div>
    );
}

export function FechaNacimientoField({
    control,
    errors,
}: {
    control: Control<OnboardingData>;
    errors: FieldErrors<OnboardingData>;
}) {
    return (
        <Controller
            control={control}
            name="fechaNacimiento"
            render={({ field }) => (
                <FormInput
                    {...field}
                    type="date"
                    icon={<Calendar size={18} />}
                    label="Fecha de nacimiento"
                    error={errors.fechaNacimiento?.message}
                />
            )}
        />
    );
}

export function OnboardingFormActions({
    isLoading,
    isValid,
    onLogout,
}: {
    isLoading: boolean;
    isValid: boolean;
    onLogout: () => void;
}) {
    return (
        <div className="mt-2 flex flex-col gap-2 md:flex-row">
            <Button
                type="button"
                onClick={onLogout}
                variant="secondary"
                fullWidth
                size="sm"
                rounded="lg"
                disabled={isLoading}
                className="h-12"
            >
                <span className="text-sm">Salir</span>
            </Button>
            <Button
                type="submit"
                variant="primary"
                fullWidth
                size="sm"
                rounded="lg"
                disabled={isLoading || !isValid}
                className="h-12 shadow-sm"
            >
                {isLoading ? (
                    <div className="flex items-center justify-center gap-2">
                        <SpinnerLoader size="h-4 w-4" />
                        <span className="text-sm">Completando...</span>
                    </div>
                ) : (
                    <span className="text-sm">Completar perfil</span>
                )}
            </Button>
        </div>
    );
}
