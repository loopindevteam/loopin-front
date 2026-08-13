"use client";
import { m } from "framer-motion";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AUTH_BRAND_COPY } from "@/components/auth/authBrandCopy";
import { SocialButton } from "@/components/auth/SocialButton";
import { LoginEmailForm } from "@/components/auth/LoginEmailForm";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AuthDivider } from "@/components/auth/AuthDivider";
import { EmailVerificationModal } from "@/components/auth/EmailVerificationModal";
import { LoginFormData } from "@/hooks/useLoginForm";

export type LoginPageStatus = {
    loading: boolean;
    googleAuthInProgress: boolean;
    emailNotVerified: boolean;
};

export type LoginFormUi = {
    showPassword: boolean;
    submitting: boolean;
    canSubmit: boolean;
};

export interface LoginPageViewProps {
    status: LoginPageStatus;
    formData: LoginFormData;
    formUi: LoginFormUi;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onTogglePassword: () => void;
    onSubmit: () => void;
    onGoogleLogin: () => void;
    onResendVerificationEmail: () => void;
    onCloseAndClean: () => void;
    onNavigateToRegister: () => void;
    onNavigateToEncargadoRegister?: () => void;
    onNavigateToHome: () => void;
    onNavigateToForgotPassword?: () => void;
}

export default function LoginPageView({
    status,
    formData,
    formUi,
    onInputChange,
    onTogglePassword,
    onSubmit,
    onGoogleLogin,
    onResendVerificationEmail,
    onCloseAndClean,
    onNavigateToRegister,
    onNavigateToEncargadoRegister,
    onNavigateToHome,
    onNavigateToForgotPassword,
}: LoginPageViewProps) {
    if (status.loading) {
        return (
            <div className="h-screen bg-gradient-to-br from-[var(--violet-50)] to-white flex items-center justify-center p-6">
                <div className="flex flex-col items-center gap-4">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                    <p className="text-[var(--violet)] font-semibold">Validando autenticación...</p>
                </div>
            </div>
        );
    }

    return (
        <AuthLayout
            mobileTitle="¡Bienvenido de vuelta!"
            mobileSubtitle="Te extrañamos! Por favor ingresá tus datos."
            desktopTitle="¡Bienvenido de vuelta!"
            desktopSubtitle="Te extrañamos! Por favor ingresá tus datos."
            brandEyebrow={AUTH_BRAND_COPY.login.eyebrow}
            brandHeadline={[...AUTH_BRAND_COPY.login.headline]}
            onBackToHome={onNavigateToHome}
        >
            <EmailVerificationModal
                open={status.emailNotVerified}
                onResend={onResendVerificationEmail}
                onClose={onCloseAndClean}
            />

            <m.div layout className="w-full flex flex-col gap-4">
                <SocialButton
                    onClick={onGoogleLogin}
                    isLoading={status.googleAuthInProgress}
                />

                <AuthDivider />

                <LoginEmailForm
                    email={formData.email}
                    onEmailChange={(value) => onInputChange({ target: { name: "email", value } } as React.ChangeEvent<HTMLInputElement>)}
                    password={formData.password}
                    onPasswordChange={(value) => onInputChange({ target: { name: "password", value } } as React.ChangeEvent<HTMLInputElement>)}
                    showPassword={formUi.showPassword}
                    onTogglePassword={onTogglePassword}
                    onSubmit={onSubmit}
                    submitting={formUi.submitting}
                    canSubmit={formUi.canSubmit}
                    onForgotPassword={onNavigateToForgotPassword}
                />
            </m.div>

            <m.div layout>
            <AuthFooter
                showToggle={true}
                toggleText="¿No tenés cuenta?"
                toggleLinkText="Registrate"
                onToggleClick={onNavigateToRegister}
                showBackToHome={false}
            />
            </m.div>

            {onNavigateToEncargadoRegister && (
                <button
                    type="button"
                    onClick={onNavigateToEncargadoRegister}
                    className="mt-4 w-full text-center text-sm text-[var(--violet)] hover:underline"
                >
                    ¿Tenés un negocio? Registralo en 2 pasos
                </button>
            )}
        </AuthLayout>
    );
}
