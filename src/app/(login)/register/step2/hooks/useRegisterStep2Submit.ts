"use client";

import { useState } from "react";
import { createUser } from "@/api/usuariosFetch";
import { auth } from "@/auth/firebase";
import toast from "react-hot-toast";
import { useRegister } from "@/context/RegisterContext";
import { Step2Data } from "./useRegisterStep2Form";

export interface UseRegisterStep2SubmitReturn {
    isLoading: boolean;
    submit: (formData: Step2Data, onSuccess: () => void, onError: () => void) => Promise<void>;
}

export function useRegisterStep2Submit(): UseRegisterStep2SubmitReturn {
    const [isLoading, setIsLoading] = useState(false);
    const { updateStep2Data, clearData } = useRegister();

    const submit = async (
        formData: Step2Data,
        onSuccess: () => void,
        onError: () => void
    ): Promise<void> => {
        setIsLoading(true);
        const toastId = toast.loading("Completando registro...");

        try {
            // Obtener token y UID de localStorage
            const token = localStorage.getItem('token');
            const firebaseUID = localStorage.getItem('firebaseUID');

            if (!token || !firebaseUID) {
                toast.error("Error: Token no encontrado. Intenta desde el paso 1", { id: toastId });
                onError();
                return;
            }

            // Formatear fecha de nacimiento
            const fechaNacimiento = new Date(formData.fechaNacimiento).toISOString().split('T')[0];

            // Estructura de datos para la API
            const dataToSave = {
                usuario: {
                    usu_username: `${formData.nombre}${formData.apellido}`.toLowerCase().replace(/\s+/g, ''),
                    usu_cel: formData.celular,
                    usu_dni: formData.dni,
                    usu_loc_id: formData.localidad
                },
                cliente: {
                    cli_nom: formData.nombre,
                    cli_ape: formData.apellido,
                    cli_fecha_nac: fechaNacimiento
                }
            };

            const res = await createUser(dataToSave, token);
            
            if (!res.ok) {
                // Si falla el registro en BD, eliminar usuario de Firebase
                const currentUser = auth.currentUser;
                if (currentUser) {
                    await currentUser.delete();
                }

                // Limpiar localStorage COMPLETAMENTE (incluyendo token y uid)
                localStorage.clear();

                toast.error("Error al completar registro: " + (res.data?.error || "Intenta nuevamente"), { id: toastId });
                onError();
                return;
            }

            // Registro exitoso
            updateStep2Data(formData);
            toast.success("¡Registro completado exitosamente! Bienvenido a Loopin", { id: toastId });

            // Limpiar datos del contexto
            clearData();

            // LIMPIAR COMPLETAMENTE EL LOCALSTORAGE AL COMPLETAR REGISTRO
            localStorage.clear();

            onSuccess();

        } catch (error: any) {
            // Si algo falla, limpiar Firebase y localStorage
            try {
                const currentUser = auth.currentUser;
                if (currentUser) {
                    await currentUser.delete();
                }
            } catch (deleteError) {
                // Error al eliminar usuario de Firebase
            }

            // Limpiar localStorage COMPLETAMENTE
            localStorage.clear();

            toast.error("Error inesperado: " + error.message, { id: toastId });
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

