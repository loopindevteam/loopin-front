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
import { asFirebaseAuthError } from "@/types/api-error";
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
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );
            const firebaseUser = userCredential.user;

            await sendEmailVerification(firebaseUser, {
                url: `${window.location.origin}/login`,
                handleCodeInApp: false
            });

            await signOut(auth);

            toast.success("Cuenta creada. Revisá tu email para verificar", { id: toastId });

            return {
                type: 'success',
                user: firebaseUser,
                email: formData.email,
            };

        } catch (error: unknown) {
            const authError = asFirebaseAuthError(error);

            toast.dismiss(toastId);

            if (authError.code === 'auth/email-already-in-use') {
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

            } else if (authError.message?.includes('BLOCKING_FUNCTION_ERROR_RESPONSE')) {
                await signOut(auth);

                toast.success("Cuenta creada. Verificá tu email e iniciá sesión manualmente.", {
                    duration: 5000
                });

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
                let errorMessage = "Error al crear la cuenta";

                switch (authError.code) {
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
