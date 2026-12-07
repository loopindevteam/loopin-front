import toast from "react-hot-toast";
import { useSearchParams } from "next/navigation";
import { logger } from "@/utils/logger";
import { useAuth } from "@/hooks/useAuth";
import { useLoginEnteringFeedback } from "@/hooks/useLoginEnteringFeedback";
import { sanitizeAuthReturnPath } from "@/lib/client/authReturnPath";
import { authErrorMessage } from "@/lib/auth/authErrorMessage";

/**
 * Hook especializado para manejar el login con Google
 * Responsabilidad única: gestión del login con Google y manejo de errores
 */
export function useGoogleLogin() {
    const { loginWithGoogle, isLoggingInWithGoogle } = useAuth();
    const { isEntering, startEntering } = useLoginEnteringFeedback();
    const searchParams = useSearchParams();
    const returnPath = sanitizeAuthReturnPath(searchParams.get("from"));

    const handleGoogleLogin = async () => {
        try {
            const navigated = await loginWithGoogle(returnPath);
            // Sin destino (email sin verificar) no hay toast: lo explica el modal.
            if (navigated) {
                startEntering();
            }
        } catch (error) {
            logger.error("Error en Google login", error, { category: "auth" });

            toast.error(authErrorMessage(error, "google"), { duration: 6000 });
        }
    };

    return {
        handleGoogleLogin,
        isLoggingInWithGoogle: isLoggingInWithGoogle || isEntering,
    };
}
