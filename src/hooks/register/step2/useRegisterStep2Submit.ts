"use client";

import { useState } from "react";
import { createUser } from "@/api/usuariosFetch";
import { auth } from "@/auth/firebase";
import toast from "react-hot-toast";
import { useRegister } from "@/context/RegisterContext";
import { Step2Data } from "./useRegisterStep2Form";
import { TERMINOS_COPY } from "@/lib/business/terminos/terminosCopy";
import { generateUsernameFromName } from "@/lib/auth/generateUsername";
import { normalizePhoneAr } from "@/lib/validation/phone";
import {
    CLIENTE_REGISTRO_FALLBACK,
    classifyClienteRegistroFailure,
    type ClienteRegistroField,
} from "@/lib/register/clienteRegistroError";
import { getErrorMessage } from "@/types/api-error";

const SESSION_LOST_MESSAGE = "Tu sesión se cerró. Iniciá sesión para terminar tu registro.";

/** Errores de Firebase Auth que no se arreglan reintentando: hay que volver a iniciar sesión. */
const SESSION_LOST_AUTH_CODES = new Set([
    "auth/user-token-expired",
    "auth/user-disabled",
    "auth/user-not-found",
    "auth/invalid-user-token",
]);

function isSessionLostError(error: unknown): boolean {
    if (!error || typeof error !== "object") return false;
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" && SESSION_LOST_AUTH_CODES.has(code);
}

export interface RegisterStep2SubmitCallbacks {
    onSuccess: () => void;
    /** No hay sesión de Firebase válida: hay que iniciar sesión; el login lleva al onboarding. */
    onSessionLost: () => void;
    /** El backend rechazó un dato del formulario: marcarlo para que se corrija. */
    onFieldError: (field: ClienteRegistroField, message: string) => void;
    /** La cuenta ya había terminado el alta: corresponde iniciar sesión. */
    onAlreadyRegistered: () => void;
    /** Los términos cambiaron: recargarlos y pedir que se acepten de nuevo. */
    onTermsRejected: (message: string) => void;
}

export interface UseRegisterStep2SubmitReturn {
    isLoading: boolean;
    submit: (
        formData: Step2Data,
        callbacks: RegisterStep2SubmitCallbacks,
        options: { tycVersion: string; acceptedTerms: boolean }
    ) => Promise<void>;
}

export function useRegisterStep2Submit(): UseRegisterStep2SubmitReturn {
    const [isLoading, setIsLoading] = useState(false);
    const { data: registerData, updateStep2Data, clearData } = useRegister();

    const submit = async (
        formData: Step2Data,
        callbacks: RegisterStep2SubmitCallbacks,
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
                toast.error(SESSION_LOST_MESSAGE, { id: toastId });
                callbacks.onSessionLost();
                return;
            }

            const token = await user.getIdToken();
            const firebaseUID = registerData.firebaseUID ?? user.uid;

            if (!firebaseUID) {
                toast.error(SESSION_LOST_MESSAGE, { id: toastId });
                callbacks.onSessionLost();
                return;
            }

            const fechaNacimiento = new Date(formData.fechaNacimiento).toISOString().split('T')[0];
            // El formulario guarda lo que escribió la persona (no la salida de Zod):
            // el back mide el largo antes de sacar los espacios.
            const nombre = formData.nombre.trim();
            const apellido = formData.apellido.trim();

            const dataToSave = {
                usuario: {
                    // El usuario no elige el username: lleva sufijo para que dos
                    // personas con el mismo nombre y apellido no choquen.
                    usu_username: generateUsernameFromName(nombre, apellido),
                    usu_cel: normalizePhoneAr(formData.celular) ?? formData.celular,
                    usu_dni: formData.dni.trim(),
                    usu_loc_id: formData.localidad,
                    tyc_version: options.tycVersion.trim(),
                },
                cliente: {
                    cli_nom: nombre,
                    cli_ape: apellido,
                    cli_fecha_nac: fechaNacimiento
                }
            };

            const res = await createUser(dataToSave, token);

            if (!res.ok) {
                // La cuenta de Firebase ya tiene el email verificado: no se borra.
                // El usuario corrige acá y reintenta; si se va, el login lo
                // manda al onboarding para terminar el alta.
                const failure = classifyClienteRegistroFailure(res.status, res.data);

                if (failure.kind === "already-registered") {
                    toast.success(failure.message, { id: toastId });
                    clearData();
                    callbacks.onAlreadyRegistered();
                    return;
                }

                if (failure.kind === "session") {
                    toast.error(SESSION_LOST_MESSAGE, { id: toastId });
                    callbacks.onSessionLost();
                    return;
                }

                if (failure.kind === "field") {
                    // Los inputs de este paso no se registran en react-hook-form: no hay
                    // foco ni scroll al campo, que puede quedar fuera de la pantalla. Por
                    // eso el toast sale además de marcar cada dato.
                    toast.error(failure.message, { id: toastId, duration: 6000 });
                    failure.fields.forEach(({ field, message }) =>
                        callbacks.onFieldError(field, message)
                    );
                    return;
                }

                toast.error(failure.message, { id: toastId, duration: 6000 });
                if (failure.kind === "terms") {
                    callbacks.onTermsRejected(failure.message);
                }
                return;
            }

            updateStep2Data(formData);
            toast.success("¡Registro completado exitosamente! Bienvenido a Loopin", { id: toastId });
            clearData();
            callbacks.onSuccess();

        } catch (error: unknown) {
            if (isSessionLostError(error)) {
                toast.error(SESSION_LOST_MESSAGE, { id: toastId });
                callbacks.onSessionLost();
                return;
            }
            toast.error(getErrorMessage(error, CLIENTE_REGISTRO_FALLBACK), { id: toastId });
        } finally {
            setIsLoading(false);
        }
    };

    return {
        isLoading,
        submit,
    };
}
