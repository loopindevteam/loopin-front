"use client";

import { ArrowLeft, User, IdCard, Phone, MapPin, Calendar, Building } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AUTH_BRAND_COPY } from "@/components/auth/authBrandCopy";
import Button from "@/components/ui/buttons/Button";
import { authPrimary, authOutline } from "@/components/ui/buttons/buttonPresets";
import Input from "@/components/ui/inputs/Input";
import { Select } from "@/components/ui/inputs/Select";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import TermsAcceptanceCheckbox from "@/components/business/terminos/TermsAcceptanceCheckbox";

export interface RegisterStep2ViewProps {
    // Valores del formulario
    values: {
        nombre: string;
        apellido: string;
        dni: string;
        celular: string;
        provincia: number | undefined;
        localidad: number | undefined;
        fechaNacimiento: string;
    };
    
    // Errores del formulario
    errors: {
        nombre?: string;
        apellido?: string;
        dni?: string;
        celular?: string;
        provincia?: string;
        localidad?: string;
        fechaNacimiento?: string;
    };
    
    // Estado de carga
    isLoading: boolean;
    isFormValid: boolean;
    locationsLoading: boolean;
    
    // Opciones de ubicaciones
    provinciaOptions: Array<{ value: number; label: string }>;
    localidadOptions: Array<{ value: number; label: string }>;
    selectedProvincia: number | null;

    acceptedTerms: boolean;
    termsUrl: string | null;
    termsVersion?: string | null;
    termsError?: string | null;
    onAcceptedTermsChange: (value: boolean) => void;
    
    // Callbacks
    onNombreChange: (value: string) => void;
    onApellidoChange: (value: string) => void;
    onDniChange: (value: string) => void;
    onCelularChange: (value: string) => void;
    onProvinciaChange: (value: number) => void;
    onLocalidadChange: (value: number) => void;
    onFechaNacimientoChange: (value: string) => void;
    onSubmit: () => void;
    onBack: () => void;
    onGoToLogin: () => void;
    onGoToHome: () => void;
}

export function RegisterStep2View({
    values,
    errors,
    isLoading,
    isFormValid,
    locationsLoading,
    provinciaOptions,
    localidadOptions,
    selectedProvincia,
    acceptedTerms,
    termsUrl,
    termsVersion,
    termsError,
    onAcceptedTermsChange,
    onNombreChange,
    onApellidoChange,
    onDniChange,
    onCelularChange,
    onProvinciaChange,
    onLocalidadChange,
    onFechaNacimientoChange,
    onSubmit,
    onBack,
    onGoToLogin: _onGoToLogin,
    onGoToHome,
}: RegisterStep2ViewProps) {
    // Mostrar loading mientras cargan las ubicaciones
    if (locationsLoading) {
        return (
            <AuthLayout
                mobileTitle="Datos personales"
                mobileSubtitle="Completa tu perfil"
                desktopTitle="Datos personales"
                desktopSubtitle="Completa tu perfil"
                brandEyebrow={AUTH_BRAND_COPY.registerStep2.eyebrow}
                brandHeadline={[...AUTH_BRAND_COPY.registerStep2.headline]}
                onBackToHome={onGoToHome}
            >
                <div className="flex items-center justify-center py-12">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            mobileTitle="Datos personales"
            mobileSubtitle="Completa tu perfil"
            desktopTitle="Datos personales"
            desktopSubtitle="Completa tu perfil"
            brandEyebrow={AUTH_BRAND_COPY.registerStep2.eyebrow}
            brandHeadline={[...AUTH_BRAND_COPY.registerStep2.headline]}
            onBackToHome={onGoToHome}
        >
            {/* Form - Solo inputs y botones */}
            <div className="space-y-3 md:space-y-4">
                {/* Nombre y Apellido */}
                <div className="grid grid-cols-2 gap-2 md:gap-3">
                    <div>
                        <Input
                            label="Nombre"
                            type="text"
                            placeholder="Tu nombre"
                            icon={<User size={16} />}
                            variant={errors.nombre ? "error" : "default"}
                            value={values.nombre}
                            onChange={(e) => onNombreChange(e.target.value)}
                        />
                        {errors.nombre && (
                            <p className="text-red-500 text-xs mt-1">{errors.nombre}</p>
                        )}
                    </div>
                    <div>
                        <Input
                            label="Apellido"
                            type="text"
                            placeholder="Tu apellido"
                            icon={<User size={16} />}
                            variant={errors.apellido ? "error" : "default"}
                            value={values.apellido}
                            onChange={(e) => onApellidoChange(e.target.value)}
                        />
                        {errors.apellido && (
                            <p className="text-red-500 text-xs mt-1">{errors.apellido}</p>
                        )}
                    </div>
                </div>

                {/* DNI y Celular */}
                <div className="grid grid-cols-2 gap-2 md:gap-3">
                    <div>
                        <Input
                            label="DNI"
                            type="text"
                            placeholder="12345678"
                            icon={<IdCard size={16} />}
                            variant={errors.dni ? "error" : "default"}
                            value={values.dni}
                            onChange={(e) => onDniChange(e.target.value)}
                        />
                        {errors.dni && (
                            <p className="text-red-500 text-xs mt-1">{errors.dni}</p>
                        )}
                    </div>
                    <div>
                        <Input
                            label="Celular"
                            type="text"
                            placeholder="11 1234 5678"
                            icon={<Phone size={16} />}
                            variant={errors.celular ? "error" : "default"}
                            value={values.celular}
                            onChange={(e) => onCelularChange(e.target.value)}
                        />
                        {errors.celular && (
                            <p className="text-red-500 text-xs mt-1">{errors.celular}</p>
                        )}
                    </div>
                </div>

                {/* Provincia y Localidad */}
                <div className="grid grid-cols-2 gap-2 md:gap-3">
                    <div>
                        <Select
                            label="Provincia"
                            options={provinciaOptions}
                            placeholder="Seleccionar provincia..."
                            icon={<Building size={16} />}
                            error={errors.provincia}
                            variant="input"
                            value={values.provincia || 0}
                            onChange={(e) => onProvinciaChange(Number(e.target.value))}
                            onCustomChange={(value) => onProvinciaChange(typeof value === 'number' ? value : parseInt(value.toString()))}
                        />
                    </div>
                    <div>
                        <Select
                            label="Localidad"
                            options={localidadOptions}
                            placeholder={selectedProvincia ? "Seleccionar localidad..." : "Primero selecciona una provincia"}
                            icon={<MapPin size={16} />}
                            error={errors.localidad}
                            variant="input"
                            disabled={!selectedProvincia}
                            value={values.localidad || 0}
                            onChange={(e) => onLocalidadChange(Number(e.target.value))}
                            onCustomChange={(value) => onLocalidadChange(typeof value === 'number' ? value : parseInt(value.toString()))}
                        />
                    </div>
                </div>

                {/* Fecha de Nacimiento */}
                <div>
                    <Input
                        label="Fecha de nacimiento"
                        type="date"
                        icon={<Calendar size={16} />}
                        variant={errors.fechaNacimiento ? "error" : "default"}
                        value={values.fechaNacimiento}
                        onChange={(e) => onFechaNacimientoChange(e.target.value)}
                    />
                    {errors.fechaNacimiento && (
                        <p className="text-red-500 text-xs mt-1">{errors.fechaNacimiento}</p>
                    )}
                </div>

                <TermsAcceptanceCheckbox
                    checked={acceptedTerms}
                    onChange={onAcceptedTermsChange}
                    termsUrl={termsUrl}
                    termsVersion={termsVersion}
                    error={termsError}
                    disabled={isLoading}
                />

                {/* Botones */}
                <div className="pt-1 md:pt-2 space-y-2">
                    <Button
                        {...authPrimary}
                        onClick={onSubmit}
                        disabled={!isFormValid}
                        loading={isLoading}
                        loadingLabel="Registrando..."
                    >
                        Registrarme
                    </Button>

                    <Button
                        {...authOutline}
                        onClick={onBack}
                        disabled={isLoading}
                    >
                        <ArrowLeft size={16} className="mr-2" />
                        Atrás
                    </Button>
                </div>
            </div>
        </AuthLayout>
    );
}
