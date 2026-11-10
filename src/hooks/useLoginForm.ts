import { useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { useAuth } from "@/hooks/useAuth";
import { useLoginEnteringFeedback } from "@/hooks/useLoginEnteringFeedback";
import { sanitizeAuthReturnPath } from "@/lib/client/authReturnPath";
import {
    authBackendUnavailableMessage,
    isAuthBackendUnavailableError,
} from "@/lib/auth/authBackendError";

export interface LoginFormData {
    email: string;
    password: string;
}

export interface UseLoginFormReturn {
    formData: LoginFormData;
    showPassword: boolean;
    isSubmitting: boolean;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleTogglePassword: () => void;
    handleSubmit: () => Promise<void>;
    canSubmit: boolean;
}

/**
 * Hook especializado para manejar el formulario de login
 * Responsabilidad única: gestión de estado del formulario, validaciones y submit
 */
export function useLoginForm(): UseLoginFormReturn {
    const { login, isLogginIn } = useAuth();
    const searchParams = useSearchParams();
    const returnPath = sanitizeAuthReturnPath(searchParams.get("from"));
    const [formData, setFormData] = useState<LoginFormData>({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const { isEntering, startEntering } = useLoginEnteringFeedback();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleTogglePassword = () => {
        setShowPassword(!showPassword);
    };

    const handleSubmit = async () => {
        // Validaciones básicas
        if (!formData.email || !formData.password) {
            toast.error("Completá todos los campos");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            toast.error("Ingresá un email válido");
            return;
        }

        // Infinity: el login puede pasar los 4 s del duration global; todas las
        // salidas de abajo reemplazan este toast.
        const toastId = toast.loading("Iniciando sesión...", { duration: Infinity });
        // Al reemplazarlo hay que resetear el duration: react-hot-toast mezcla
        // las opciones con las del toast anterior y heredaría el Infinity.
        const replaceLoading = { id: toastId, duration: undefined };

        try {
            const navigated = await login(formData.email, formData.password, returnPath);
            if (navigated) {
                // La página se va: el form queda como está hasta desmontarse.
                startEntering(toastId);
                return;
            }
            // Sin destino (email sin verificar): el modal explica qué hacer y un
            // "sesión iniciada" lo contradiría.
            setFormData({ email: "", password: "" });
            setShowPassword(false);
            toast.dismiss(toastId);
        } catch (error) {
            setFormData((prev) => ({ ...prev, password: "" }));
            setShowPassword(false);

            const authError = error as { message?: string; code?: string };
            const isInvalidCredential =
                authError.code === 'auth/invalid-credential' ||
                authError.code === 'auth/wrong-password' ||
                authError.code === 'auth/user-not-found';

            if (!isInvalidCredential) {
                logger.error('Error en login', error, { category: 'auth' });
            }

            let errorMessage = "Error al iniciar sesión";

            if (isAuthBackendUnavailableError(error)) {
                toast.error(authBackendUnavailableMessage(error), replaceLoading);
                return;
            }

            if (authError.message && authError.message.includes('EMAIL_NOT_VERIFIED')) {
                errorMessage = "Tu email no está verificado. Revisá tu bandeja de entrada y hacé clic en el enlace de verificación.";
                toast.error(errorMessage, { id: toastId, duration: 6000 });
                return;
            }

            if (authError.code) {
                switch (authError.code) {
                    // Un mismo mensaje para "no existe" y "contraseña
                    // incorrecta": distinguirlos revela si un email está
                    // registrado en Loopin (enumeración de cuentas). Mobile
                    // ya resuelve esto así (mapFirebaseAuthError) — acá se
                    // alinea, no se inventa un criterio nuevo.
                    case 'auth/user-not-found':
                    case 'auth/wrong-password':
                    case 'auth/invalid-credential':
                        errorMessage = "Email o contraseña incorrectos";
                        break;
                    case 'auth/invalid-email':
                        errorMessage = "Email inválido";
                        break;
                    case 'auth/user-disabled':
                        errorMessage = "Esta cuenta ha sido deshabilitada";
                        break;
                    case 'auth/too-many-requests':
                        errorMessage = "Demasiados intentos. Intentá más tarde";
                        break;
                    case 'auth/internal-error':
                        if (authError.message && authError.message.includes('EMAIL_NOT_VERIFIED')) {
                            errorMessage = "Tu email no está verificado. Revisá tu bandeja de entrada.";
                        } else {
                            errorMessage = "Error interno del servidor. Intentá más tarde.";
                        }
                        break;
                    default:
                        errorMessage = "Error de autenticación";
                }
            }

            toast.error(errorMessage, replaceLoading);
        }
    };

    const isSubmitting = isLogginIn || isEntering;
    const canSubmit = !isSubmitting && !!formData.email && !!formData.password;

    return {
        formData,
        showPassword,
        isSubmitting,
        handleInputChange,
        handleTogglePassword,
        handleSubmit,
        canSubmit,
    };
}

