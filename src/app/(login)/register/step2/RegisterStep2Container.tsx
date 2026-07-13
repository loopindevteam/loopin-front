"use client";

import { RegisterStep2View } from "./RegisterStep2View";
import { useRegisterStep2Form } from "@/hooks/register/step2/useRegisterStep2Form";
import { useRegisterStep2Location } from "@/hooks/register/step2/useRegisterStep2Location";
import { useRegisterStep2Submit } from "@/hooks/register/step2/useRegisterStep2Submit";
import { useRegisterStep2Guard } from "@/hooks/register/step2/useRegisterStep2Guard";
import { useRegisterNavigation } from "@/hooks/useRegisterNavigation";

export function RegisterStep2Container() {
    const { goToStep1, goToLogin, goToHome } = useRegisterNavigation();
    
    // Guard: Verifica paso 1 y maneja redirecciones
    const { canRender, setRegistrationSuccess } = useRegisterStep2Guard();
    
    // Location: Maneja provincias y localidades
    const {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        isLoading: locationsLoading,
    } = useRegisterStep2Location();
    
    // Form: Maneja react-hook-form y validaciones
    const {
        values,
        errors,
        isFormValid,
        setNombre,
        setApellido,
        setDni,
        setCelular,
        setProvincia,
        setLocalidad,
        setFechaNacimiento,
        getFormData,
    } = useRegisterStep2Form(selectedProvincia, selectedLocalidad);
    
    // Submit: Maneja API y Firebase Auth
    const { isLoading, submit } = useRegisterStep2Submit();

    // Handler para submit
    const handleSubmit = async () => {
        const formData = getFormData();
        await submit(
            formData,
            () => {
                // onSuccess
                setRegistrationSuccess(true);
                setTimeout(() => {
                    goToLogin();
                }, 200);
            },
            () => {
                // onError
                goToStep1();
            }
        );
    };

    // Si no puede renderizar, no mostrar nada
    if (!canRender) {
        return null;
    }

    return (
        <RegisterStep2View
            values={values}
            errors={errors}
            isLoading={isLoading}
            isFormValid={isFormValid}
            locationsLoading={locationsLoading}
            provinciaOptions={provinciaOptions}
            localidadOptions={localidadOptions}
            selectedProvincia={selectedProvincia}
            onNombreChange={setNombre}
            onApellidoChange={setApellido}
            onDniChange={setDni}
            onCelularChange={setCelular}
            onProvinciaChange={(value) => {
                setSelectedProvincia(value);
                setProvincia(value);
            }}
            onLocalidadChange={(value) => {
                setSelectedLocalidad(value);
                setLocalidad(value);
            }}
            onFechaNacimientoChange={setFechaNacimiento}
            onSubmit={handleSubmit}
            onBack={goToStep1}
            onGoToLogin={goToLogin}
            onGoToHome={goToHome}
        />
    );
}

