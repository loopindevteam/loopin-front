"use client";

import { useState } from "react";
import { createUser } from "@/api/usuariosFetch";
import { auth } from "@/auth/firebase";
import toast from "react-hot-toast";
import { useRegister } from "@/context/RegisterContext";
import { Step2Data } from "./useRegisterStep2Form";
import { TERMINOS_COPY } from "@/lib/business/terminos/terminosCopy";

export interface UseRegisterStep2SubmitReturn {
    isLoading: boolean;
    submit: (
        formData: Step2Data,
        onSuccess: () => void,
        onError: () => void,
        options: { tycVersion: string; acceptedTerms: boolean }
    ) => Promise<void>;
}

export function useRegisterStep2Submit(): UseRegisterStep2SubmitReturn {
    const [isLoading, setIsLoading] = useState(false);
    const { data: registerData, updateStep2Data, clearData } = useRegister();

    const submit = async (
        formData: Step2Data,
        onSuccess: () => void,
        onError: () => void,
        options: { tycVersion: string; acceptedTerms: boolean }
    ): Promise<void> => {
        setIsLoading(true);
        const toastId = toast.loading("Completando registro...");

        try {
            if (!options.acceptedTerms || !options.tycVersion.trim()) {
                toast.error(TERMINOS_COPY.mustAccept, { id: toastId });
                return;
            }

            await auth.authStateReady();
            const user = auth.currentUser;

            if (!user) {
                toast.error("Error: sesión no encontrada. Volvé al paso 1.", { id: toastId });
                onError();
                return;
            }

            const token = await user.getIdToken();
            const firebaseUID = registerData.firebaseUID ?? user.uid;

            if (!firebaseUID) {
                toast.error("Error: datos de registro incompletos. Volvé al paso 1.", { id: toastId });
                onError();
                return;
            }

            const fechaNacimiento = new Date(formData.fechaNacimiento).toISOString().split('T')[0];

            const dataToSave = {
                usuario: {
                    usu_username: `${formData.nombre}${formData.apellido}`.toLowerCase().replace(/\s+/g, ''),
                    usu_cel: formData.celular,
                    usu_dni: formData.dni,
                    usu_loc_id: formData.localidad,
                    tyc_version: options.tycVersion.trim(),
                },
                cliente: {
                    cli_nom: formData.nombre,
                    cli_ape: formData.apellido,
                    cli_fecha_nac: fechaNacimiento
                }
            };

            const res = await createUser(dataToSave, token);

            if (!res.ok) {
                const currentUser = auth.currentUser;
                if (currentUser) {
                    await currentUser.delete();
                }

                toast.error("Error al completar registro: " + (res.data?.error || "Intenta nuevamente"), { id: toastId });
                onError();
                return;
            }

            updateStep2Data(formData);
            toast.success("¡Registro completado exitosamente! Bienvenido a Loopin", { id: toastId });
            clearData();
            onSuccess();

        } catch (error: unknown) {
            try {
                const currentUser = auth.currentUser;
                if (currentUser) {
                    await currentUser.delete();
                }
            } catch {
                // ignore delete errors
            }

            const message = error instanceof Error ? error.message : "Error inesperado";
            toast.error("Error inesperado: " + message, { id: toastId });
            onError();

        } finally {
            setIsLoading(false);
        }
    };

    return {
        isLoading,
        submit,
    };
}
