import { useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { useAuth } from "@/hooks/useAuth";
import { useLoginEnteringFeedback } from "@/hooks/useLoginEnteringFeedback";
import { sanitizeAuthReturnPath } from "@/lib/client/authReturnPath";
import { firebaseAuthErrorCode } from "@loopin/auth-core";
import { authErrorMessage } from "@/lib/auth/authErrorMessage";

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
            toast.error("Completá el email y la contraseña.");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            toast.error("Ingresá un email válido.");
            return;
        }

        // Infinity: el login puede pasar los 4 s del duration global; todas las
        // salidas de abajo reemplazan este toast.
        const toastId = toast.loading("Iniciando sesión...", { duration: Infinity });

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

            const code = firebaseAuthErrorCode(error);
            const isInvalidCredential =
                code === 'auth/invalid-credential' ||
                code === 'auth/wrong-password' ||
                code === 'auth/user-not-found';

            if (!isInvalidCredential) {
                logger.error('Error en login', error, { category: 'auth' });
            }

            // Con duration explícito: react-hot-toast mezcla las opciones con las
            // del toast anterior y heredaría el Infinity.
            toast.error(authErrorMessage(error, 'login'), { id: toastId, duration: 6000 });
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

