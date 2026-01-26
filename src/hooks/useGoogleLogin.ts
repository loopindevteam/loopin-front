import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { useAuth } from "@/hooks/useAuth";

/**
 * Hook especializado para manejar el login con Google
 * Responsabilidad única: gestión del login con Google y manejo de errores
 */
export function useGoogleLogin() {
    const { loginWithGoogle, isLoggingInWithGoogle } = useAuth();

    const handleGoogleLogin = async () => {
        const toastId = toast.loading("Iniciando sesión con Google...");

        try {
            await loginWithGoogle();
            toast.success("Sesión iniciada con Google", { id: toastId });
        } catch (error) {
            logger.error("❌ Error en Google login:", error);

            let errorMessage = "Error con Google login";

            const authError = error as { code?: string };

            if (authError.code) {
                switch (authError.code) {
                    case 'auth/popup-closed-by-user':
                        errorMessage = "Login cancelado";
                        break;
                    case 'auth/popup-blocked':
                        errorMessage = "Popup bloqueado. Permitir popups para este sitio";
                        break;
                    case 'auth/network-request-failed':
                        errorMessage = "Error de conexión";
                        break;
                    default:
                        errorMessage = "Error con Google login";
                }
            }

            toast.error(errorMessage, { id: toastId });
        }
    };

    return {
        handleGoogleLogin,
        isLoggingInWithGoogle,
    };
}

