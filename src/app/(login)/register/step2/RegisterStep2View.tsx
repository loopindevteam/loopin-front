"use client";

import { ArrowLeft, User, Hash, Phone, MapPin, Calendar, Building } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import Button from "@/components/ui/buttons/Button";
import Input from "@/components/ui/inputs/Input";
import { Select } from "@/components/ui/inputs/Select";
import SpinnerButton from "@/components/SpinnerButton";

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
    onNombreChange,
    onApellidoChange,
    onDniChange,
    onCelularChange,
    onProvinciaChange,
    onLocalidadChange,
    onFechaNacimientoChange,
    onSubmit,
    onBack,
    onGoToLogin,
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
                onBackToHome={onGoToHome}
            >
                <div className="flex items-center justify-center py-12">
                    <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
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
            onBackToHome={onGoToHome}
        >
            {/* Form - Solo inputs y botones */}
            <div className="space-y-3 lg:space-y-4">
                {/* Nombre y Apellido */}
                <div className="grid grid-cols-2 gap-2 lg:gap-3">
                    <div>
                        <label className="block text-xs lg:text-sm font-semibold text-purple-600 mb-1">
                            Nombre
                        </label>
                        <Input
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
                        <label className="block text-xs lg:text-sm font-semibold text-purple-600 mb-1">
                            Apellido
                        </label>
                        <Input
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
                <div className="grid grid-cols-2 gap-2 lg:gap-3">
                    <div>
                        <label className="block text-xs lg:text-sm font-semibold text-purple-600 mb-1">
                            DNI
                        </label>
                        <Input
                            type="text"
                            placeholder="12345678"
                            icon={<Hash size={16} />}
                            variant={errors.dni ? "error" : "default"}
                            value={values.dni}
                            onChange={(e) => onDniChange(e.target.value)}
                        />
                        {errors.dni && (
                            <p className="text-red-500 text-xs mt-1">{errors.dni}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs lg:text-sm font-semibold text-purple-600 mb-1">
                            Celular
                        </label>
                        <Input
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
                <div className="grid grid-cols-2 gap-2 lg:gap-3">
                    <div>
                        <label className="block text-xs lg:text-sm font-semibold text-purple-600 mb-1">
                            Provincia
                        </label>
                        <Select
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
                        <label className="block text-xs lg:text-sm font-semibold text-purple-600 mb-1">
                            Localidad
                        </label>
                        <Select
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
                    <label className="block text-xs lg:text-sm font-semibold text-purple-600 mb-1">
                        Fecha de nacimiento
                    </label>
                    <Input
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

                {/* Botones */}
                <div className="pt-1 lg:pt-2 space-y-2">
                    <Button
                        onClick={onSubmit}
                        variant="primary"
                        fullWidth
                        size="md"
                        rounded="full"
                        disabled={isLoading || !isFormValid}
                        className="shadow-lg"
                    >
                        {isLoading ? (
                            <div className="flex items-center justify-center space-x-2">
                                <SpinnerButton />
                                <span className="text-sm lg:text-base">Registrando...</span>
                            </div>
                        ) : (
                            <span className="text-sm lg:text-base">Registrarme</span>
                        )}
                    </Button>

                    <Button
                        onClick={onBack}
                        variant="outline"
                        fullWidth
                        size="md"
                        rounded="full"
                        disabled={isLoading}
                        className="shadow-lg flex items-center justify-center"
                    >
                        <ArrowLeft size={16} className="mr-2" />
                        <span className="text-sm lg:text-base">Atrás</span>
                    </Button>
                </div>
            </div>
        </AuthLayout>
    );
}
