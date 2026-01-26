import { signOut } from "firebase/auth";
import { auth } from "@/auth/firebase";
import { useAuth } from "@/hooks/useAuth";

/**
 * Hook especializado para manejar la verificación de email
 * Responsabilidad única: gestión del modal y acciones de verificación de email
 */
export function useEmailVerification() {
    const { emailNotVerified, resendVerificationEmail } = useAuth();

    const handleResendEmail = async () => {
        await resendVerificationEmail();
    };

    const handleCloseAndClean = async () => {
        await signOut(auth);
        window.location.reload();
    };

    return {
        emailNotVerified,
        handleResendEmail,
        handleCloseAndClean,
    };
}

