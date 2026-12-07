import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/auth/firebase";
import { User, onAuthStateChanged, sendEmailVerification } from "firebase/auth";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import {
    authErrorMessage,
    resendVerificationFailure,
    VERIFICATION_SESSION_LOST_MESSAGE,
} from "@/lib/auth/authErrorMessage";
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
            toast.error(VERIFICATION_SESSION_LOST_MESSAGE);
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
            toast.error(authErrorMessage(error, "verifyEmail"), { duration: 6000 });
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
            toast.error(VERIFICATION_SESSION_LOST_MESSAGE);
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
            logger.error("Error reenviando email", error, { category: "auth" });
            const { message, tooManyRequests: shouldForceCooldown } = resendVerificationFailure(error);
            toast.error(message, { id: toastId, duration: 6000 });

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
