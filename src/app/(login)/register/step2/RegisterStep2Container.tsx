"use client";

import { useState } from "react";
import { RegisterStep2View } from "./RegisterStep2View";
import { useRegisterStep2Form } from "@/hooks/register/step2/useRegisterStep2Form";
import { useRegisterStep2Location } from "@/hooks/register/step2/useRegisterStep2Location";
import { useRegisterStep2Submit } from "@/hooks/register/step2/useRegisterStep2Submit";
import { useRegisterStep2Guard } from "@/hooks/register/step2/useRegisterStep2Guard";
import { useRegisterNavigation } from "@/hooks/useRegisterNavigation";
import { useTerminosActual } from "@/hooks/business/useTerminos";
import { TERMINOS_COPY } from "@/lib/business/terminos/terminosCopy";

export function RegisterStep2Container() {
    const { goToStep1, goToLogin, goToHome, resetAndGoToLogin } = useRegisterNavigation();
    const { canRender, setRegistrationSuccess } = useRegisterStep2Guard();
    const {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        isLoading: locationsLoading,
    } = useRegisterStep2Location();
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
        setServerError,
    } = useRegisterStep2Form(selectedProvincia, selectedLocalidad);
    const { isLoading, submit } = useRegisterStep2Submit();
    const terminosQuery = useTerminosActual(canRender);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [termsError, setTermsError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (!acceptedTerms) {
            setTermsError(TERMINOS_COPY.mustAccept);
            return;
        }
        const tycVersion = terminosQuery.data?.data.version;
        if (!tycVersion) {
            setTermsError(TERMINOS_COPY.termsUnavailable);
            return;
        }
        setTermsError(null);
        const formData = getFormData();
        await submit(
            formData,
            {
                onSuccess: () => {
                    setRegistrationSuccess(true);
                    setTimeout(() => {
                        goToLogin();
                    }, 200);
                },
                onSessionLost: resetAndGoToLogin,
                onFieldError: setServerError,
                onAlreadyRegistered: () => {
                    setRegistrationSuccess(true);
                    goToLogin();
                },
                onTermsRejected: (message) => {
                    setAcceptedTerms(false);
                    setTermsError(message);
                    void terminosQuery.refetch();
                },
            },
            { tycVersion, acceptedTerms }
        );
    };

    if (!canRender) {
        return null;
    }

    return (
        <RegisterStep2View
            values={values}
            errors={errors}
            isLoading={isLoading}
            isFormValid={
                isFormValid && acceptedTerms && Boolean(terminosQuery.data?.data.version)
            }
            locationsLoading={locationsLoading}
            provinciaOptions={provinciaOptions}
            localidadOptions={localidadOptions}
            selectedProvincia={selectedProvincia}
            acceptedTerms={acceptedTerms}
            termsUrl={terminosQuery.data?.data.url_documento ?? null}
            termsVersion={terminosQuery.data?.data.version}
            termsError={
                termsError ??
                (terminosQuery.isError ? TERMINOS_COPY.termsUnavailable : null)
            }
            onAcceptedTermsChange={(value) => {
                setAcceptedTerms(value);
                if (value) setTermsError(null);
            }}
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
