import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/auth/firebase";
import { User, onAuthStateChanged, sendEmailVerification } from "firebase/auth";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { asFirebaseAuthError } from "@/types/api-error";
import { useRegister } from "@/context/RegisterContext";

export function useRegisterEmailVerification(user: User | null, _email: string) {
    const router = useRouter();
    const { updateStep1Data } = useRegister();
    const [isCheckingVerification, setIsCheckingVerification] = useState(false);

    useEffect(() => {
        if (!user) {
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            if (firebaseUser && firebaseUser.uid === user.uid) {
                return;
            }
        });

        return () => unsubscribe();
    }, [user]);

    const completeVerifiedSignup = () => {
        toast.success("¡Email verificado correctamente!");
        updateStep1Data({
            email: user!.email!,
            firebaseUID: user!.uid
        });
        setTimeout(() => {
            router.push("/login");
        }, 1000);
        return true;
    };

    const checkEmailVerification = async () => {
        if (!user) {
            toast.error("No hay usuario para verificar");
            return;
        }

        if (user.emailVerified) {
            return completeVerifiedSignup();
        }

        setIsCheckingVerification(true);

        try {
            await user.reload();
        } catch (error) {
            logger.error("Error verificando email", error, { category: "auth" });
            toast.error("Error al verificar el email. Intentá nuevamente.");
            return false;
        } finally {
            setIsCheckingVerification(false);
        }

        if (user.emailVerified) {
            return completeVerifiedSignup();
        }

        toast("Todavía no hemos detectado la verificación. Asegurate de hacer clic en el enlace del email.", {
            icon: "📧",
            duration: 4000
        });
        return false;
    };

    const resendVerificationEmail = async (
        markEmailSent: () => void,
        forceCooldown: (duration?: number) => void
    ): Promise<{ success: boolean; shouldForceCooldown?: boolean }> => {
        if (!user) {
            toast.error("No hay usuario para reenviar email");
            return { success: false };
        }

        const toastId = toast.loading("Reenviando email...");

        try {
            await sendEmailVerification(user, {
                url: `${window.location.origin}/login`,
                handleCodeInApp: false
            });

            markEmailSent();

            toast.success("Email de verificación reenviado. Revisá tu bandeja de entrada.", {
                id: toastId,
                duration: 5000
            });

            return { success: true };

        } catch (error: unknown) {
            const authError = asFirebaseAuthError(error);
            logger.error("Error reenviando email", error, { category: "auth" });

            let errorMessage = "Error al reenviar el email";
            let shouldForceCooldown = false;

            if (authError.code) {
                switch (authError.code) {
                    case 'auth/too-many-requests':
                        errorMessage = "Demasiados intentos. Esperá unos minutos antes de intentar nuevamente.";
                        shouldForceCooldown = true;
                        break;
                    case 'auth/user-disabled':
                        errorMessage = "Esta cuenta ha sido deshabilitada.";
                        break;
                    case 'auth/network-request-failed':
                        errorMessage = "Error de conexión. Verificá tu internet.";
                        break;
                    default:
                        if (authError.message?.includes('TOO_MANY_ATTEMPTS')) {
                            errorMessage = "Demasiados intentos. Esperá unos minutos antes de reenviar.";
                            shouldForceCooldown = true;
                        }
                }
            }

            toast.error(errorMessage, { id: toastId, duration: 6000 });

            if (shouldForceCooldown) {
                forceCooldown(5 * 60 * 1000);
            }

            return { success: false, shouldForceCooldown };
        }
    };

    return {
        checkEmailVerification,
        resendVerificationEmail,
        isCheckingVerification,
    };
}
