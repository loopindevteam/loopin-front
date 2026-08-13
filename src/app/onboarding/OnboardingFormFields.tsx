"use client";

import { IdCard } from "lucide-react";
import { Controller, type Control, type FieldErrors } from "react-hook-form";
import FormInput from "@/components/ui/inputs/FormInput";
import Button from "@/components/ui/buttons/Button";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { authPrimary, authOutline } from "@/components/ui/buttons/buttonPresets";
import type { OnboardingData } from "@/hooks/useOnboardingHooks";

export function NombreApellidoFields({
    control,
    errors,
}: {
    control: Control<OnboardingData>;
    errors: FieldErrors<OnboardingData>;
}) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Controller
                control={control}
                name="nombre"
                render={({ field }) => (
                    <FormInput
                        {...field}
                        type="text"
                        placeholder="Tu nombre"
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
        <Controller
            control={control}
            name="dni"
            render={({ field }) => (
                <FormInput
                    {...field}
                    type="text"
                    inputMode="numeric"
                    placeholder="12345678"
                    icon={<IdCard size={18} />}
                    label="DNI"
                    helpText="Lo vas a confirmar antes de crear el perfil"
                    error={errors.dni?.message}
                />
            )}
        />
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
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Button
                type="button"
                onClick={onLogout}
                {...authOutline}
                disabled={isLoading}
            >
                Salir
            </Button>
            <Button
                type="submit"
                {...authPrimary}
                disabled={isLoading || !isValid}
            >
                {isLoading ? (
                    <div className="flex items-center justify-center gap-2">
                        <SpinnerLoader size="h-4 w-4" />
                        <span>Completando...</span>
                    </div>
                ) : (
                    "Completar perfil"
                )}
            </Button>
        </div>
    );
}
