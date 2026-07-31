"use client";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useLoginForm } from "@/hooks/useLoginForm";
import { useLoginRedirect } from "@/hooks/useLoginRedirect";
import { useEmailVerification } from "@/hooks/useEmailVerification";
import { useGoogleLogin } from "@/hooks/useGoogleLogin";
import { useAccountReactivation } from "@/hooks/useAccountReactivation";
import LoginPageView from "./LoginPageView";

/**
 * Container component que orquesta los hooks y pasa props al componente presentacional
 * Responsabilidad única: conectar lógica (hooks) con presentación (vista)
 */
export default function LoginPageContainer() {
    const router = useRouter();
    const { isLoading: authLoading, hasLoadedFromStorage } = useAuth();

    const loginForm = useLoginForm();
    const googleLogin = useGoogleLogin();
    const emailVerification = useEmailVerification();
    const reactivation = useAccountReactivation();

    useLoginRedirect();

    const isLoading = !hasLoadedFromStorage || authLoading;

    const handleNavigateToRegister = () => {
        router.push("/register");
    };

    const handleNavigateToHome = () => {
        router.push("/");
    };

    const handleNavigateToForgotPassword = () => {
        router.push("/forgot-password");
    };

    return (
        <LoginPageView
            isLoading={isLoading}
            formData={loginForm.formData}
            showPassword={loginForm.showPassword}
            isSubmitting={loginForm.isSubmitting}
            canSubmit={loginForm.canSubmit}
            onInputChange={loginForm.handleInputChange}
            onTogglePassword={loginForm.handleTogglePassword}
            onSubmit={loginForm.handleSubmit}
            isLoggingInWithGoogle={googleLogin.isLoggingInWithGoogle}
            onGoogleLogin={googleLogin.handleGoogleLogin}
            emailNotVerified={emailVerification.emailNotVerified}
            onResendVerificationEmail={emailVerification.handleResendEmail}
            onCloseAndClean={emailVerification.handleCloseAndClean}
            accountInactive={reactivation.accountInactive}
            reactivationPassword={reactivation.password}
            onReactivationPasswordChange={reactivation.setPassword}
            isReactivating={reactivation.isSubmitting}
            canReactivateWithPassword={reactivation.canReactivateWithPassword}
            canReactivateWithGoogle={reactivation.canReactivateWithGoogle}
            onReactivateWithPassword={reactivation.handleReactivateWithPassword}
            onReactivateWithGoogle={reactivation.handleReactivateWithGoogle}
            onCloseReactivation={reactivation.handleCloseAndClean}
            onNavigateToRegister={handleNavigateToRegister}
            onNavigateToHome={handleNavigateToHome}
            onNavigateToForgotPassword={handleNavigateToForgotPassword}
        />
    );
}
