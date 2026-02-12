import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/auth/firebase";
import {
    createUserWithEmailAndPassword,
    sendEmailVerification,
    signOut,
    User,
} from "firebase/auth";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { Step1Data } from "./useRegisterStep1Form";

export type SubmitResult = 
    | { type: 'success'; user: User; email: string }
    | { type: 'error'; message: string; redirectToLogin?: boolean }
    | { type: 'blocked'; user: User; email: string };

export function useRegisterStep1Submit() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const submit = async (formData: Step1Data): Promise<SubmitResult> => {
        setIsLoading(true);
        const toastId = toast.loading("Creando cuenta...");

        try {
            logger.log("🔥 INICIANDO CREACIÓN DE USUARIO");
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );
            const firebaseUser = userCredential.user;

            logger.log("🔥 USUARIO CREADO EXITOSAMENTE:", firebaseUser.email);

            // Enviar email de verificación
            await sendEmailVerification(firebaseUser, {
                url: `${window.location.origin}/login`,
                handleCodeInApp: false
            });

            // IMPORTANTE: Cerrar sesión inmediatamente para limpiar estado
            await signOut(auth);

            toast.success("Cuenta creada. Revisá tu email para verificar", { id: toastId });

            return {
                type: 'success',
                user: firebaseUser,
                email: formData.email,
            };

        } catch (error: any) {
            logger.log("🔥 CATCH EJECUTADO - ERROR:", error);
            logger.log("🔥 ERROR CODE:", error.code);

            toast.dismiss(toastId);

            // MANEJO ESPECÍFICO POR TIPO DE ERROR
            if (error.code === 'auth/email-already-in-use') {
                logger.log("📧 Email ya está registrado");

                toast.error("Este email ya está registrado. Si es tuyo, inicia sesión o recupera tu contraseña.", {
                    duration: 5000
                });

                setTimeout(() => {
                    router.push("/login");
                }, 2000);

                return {
                    type: 'error',
                    message: "Este email ya está registrado",
                    redirectToLogin: true,
                };

            } else if (error.message && error.message.includes('BLOCKING_FUNCTION_ERROR_RESPONSE')) {
                logger.log("🔒 Cloud Function bloqueó - usuario creado exitosamente");

                // Cerrar sesión para limpiar estado
                await signOut(auth);

                toast.success("Cuenta creada. Verificá tu email e iniciá sesión manualmente.", {
                    duration: 5000
                });

                // Obtener el usuario actual (puede estar autenticado a pesar del error)
                const currentUser = auth.currentUser;
                if (currentUser) {
                    return {
                        type: 'blocked',
                        user: currentUser,
                        email: formData.email,
                    };
                }

                return {
                    type: 'error',
                    message: "Error en la creación de cuenta",
                };

            } else {
                logger.log("❌ Otro tipo de error:", error.code);

                let errorMessage = "Error al crear la cuenta";

                switch (error.code) {
                    case 'auth/weak-password':
                        errorMessage = "La contraseña es muy débil (mínimo 6 caracteres)";
                        break;
                    case 'auth/invalid-email':
                        errorMessage = "El formato del email no es válido";
                        break;
                    case 'auth/network-request-failed':
                        errorMessage = "Error de conexión. Verifica tu internet";
                        break;
                    case 'auth/operation-not-allowed':
                        errorMessage = "Método de registro no habilitado";
                        break;
                    case 'auth/too-many-requests':
                        errorMessage = "Demasiados intentos. Intenta más tarde";
                        break;
                    default:
                        errorMessage = "Error inesperado al crear la cuenta";
                }

                toast.error(errorMessage, { duration: 4000 });

                return {
                    type: 'error',
                    message: errorMessage,
                };
            }
        } finally {
            setIsLoading(false);
        }
    };

    return {
        submit,
        isLoading,
    };
}

