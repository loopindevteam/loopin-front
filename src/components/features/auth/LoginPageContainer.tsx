"use client";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useLoginForm } from "@/hooks/useLoginForm";
import { useLoginRedirect } from "@/hooks/useLoginRedirect";
import { useEmailVerification } from "@/hooks/useEmailVerification";
import { useGoogleLogin } from "@/hooks/useGoogleLogin";
import {
    ENCARGADO_REGISTER_FLOW_QUERY,
    clearEncargadoRegisterIntent,
    setEncargadoRegisterIntent,
} from "@/lib/auth/registerIntent";
import LoginPageView from "./LoginPageView";

/**
 * Container component que orquesta los hooks y pasa props al componente presentacional
 * Responsabilidad única: conectar lógica (hooks) con presentación (vista)
 */
export default function LoginPageContainer() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isLoading: authLoading, hasLoadedFromStorage, hasResolvedFirebaseAuth } = useAuth();

    useEffect(() => {
        if (searchParams.get("flow") === ENCARGADO_REGISTER_FLOW_QUERY) {
            setEncargadoRegisterIntent();
        } else {
            clearEncargadoRegisterIntent();
        }
    }, [searchParams]);

    // Hooks especializados
    const loginForm = useLoginForm();
    const googleLogin = useGoogleLogin();
    const emailVerification = useEmailVerification();

    // Hook de redirección (no retorna nada, solo ejecuta efectos)
    useLoginRedirect();

    // Estado de carga combinado
    const isLoading = !hasLoadedFromStorage || authLoading || !hasResolvedFirebaseAuth;

    // Handlers de navegación
    const handleNavigateToRegister = () => {
        router.push("/register");
    };

    const handleNavigateToHome = () => {
        router.push("/");
    };

    const handleNavigateToForgotPassword = () => {
        router.push("/forgot-password");
    };

    const handleNavigateToEncargadoRegister = () => {
        setEncargadoRegisterIntent();
        router.push("/register/encargado/step1");
    };

    return (
        <LoginPageView
            status={{
                loading: isLoading,
                googleAuthInProgress: googleLogin.isLoggingInWithGoogle,
                emailNotVerified: emailVerification.emailNotVerified,
            }}
            formData={loginForm.formData}
            formUi={{
                showPassword: loginForm.showPassword,
                submitting: loginForm.isSubmitting,
                canSubmit: loginForm.canSubmit,
            }}
            onInputChange={loginForm.handleInputChange}
            onTogglePassword={loginForm.handleTogglePassword}
            onSubmit={loginForm.handleSubmit}
            onGoogleLogin={googleLogin.handleGoogleLogin}
            onResendVerificationEmail={emailVerification.handleResendEmail}
            onCloseAndClean={emailVerification.handleCloseAndClean}
            onNavigateToRegister={handleNavigateToRegister}
            onNavigateToEncargadoRegister={handleNavigateToEncargadoRegister}
            onNavigateToHome={handleNavigateToHome}
            onNavigateToForgotPassword={handleNavigateToForgotPassword}
        />
    );
}

