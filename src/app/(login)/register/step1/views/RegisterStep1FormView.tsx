"use client";

import { UseFormRegister, FieldErrors, UseFormWatch } from "react-hook-form";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AUTH_BRAND_COPY } from "@/components/auth/authBrandCopy";
import { SocialButton } from "@/components/auth/SocialButton";
import { RegisterEmailForm } from "@/components/auth/RegisterEmailForm";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AuthDivider } from "@/components/auth/AuthDivider";
import { Step1Data } from "@/hooks/register/step1/useRegisterStep1Form";
import { useGoogleLogin } from "@/hooks/useGoogleLogin";

export type RegisterFormUi = {
    loading: boolean;
    valid: boolean;
    passwordVisible: boolean;
    confirmPasswordVisible: boolean;
};

interface RegisterStep1FormViewProps {
    register: UseFormRegister<Step1Data>;
    watch: UseFormWatch<Step1Data>;
    errors: FieldErrors<Step1Data>;
    formUi: RegisterFormUi;
    onTogglePassword: () => void;
    onToggleConfirmPassword: () => void;
    onSubmit: () => void;
    onGoToLogin?: () => void;
    onGoToHome?: () => void;
}

export function RegisterStep1FormView({
    register,
    watch,
    errors,
    formUi,
    onTogglePassword,
    onToggleConfirmPassword,
    onSubmit,
    onGoToLogin,
    onGoToHome,
}: RegisterStep1FormViewProps) {
    const googleLogin = useGoogleLogin();

    const email = watch("email") || "";
    const password = watch("password") || "";
    const confirmPassword = watch("confirmPassword") || "";

    return (
        <AuthLayout
            mobileTitle="Crear cuenta"
            mobileSubtitle="Registrate con Google en segundos"
            desktopTitle="Crear cuenta"
            desktopSubtitle="Registrate con Google en segundos"
            brandEyebrow={AUTH_BRAND_COPY.registerStep1.eyebrow}
            brandHeadline={[...AUTH_BRAND_COPY.registerStep1.headline]}
            onBackToHome={onGoToHome}
        >
            <div className="w-full flex flex-col gap-4">
                <SocialButton
                    onClick={googleLogin.handleGoogleLogin}
                    isLoading={googleLogin.isLoggingInWithGoogle}
                    label="Continuar con Google"
                />

                <AuthDivider />

                <RegisterEmailForm
                    email={email}
                    onEmailChange={(value) => {
                        const event = { target: { name: "email", value } } as React.ChangeEvent<HTMLInputElement>;
                        register("email").onChange(event);
                    }}
                    emailError={errors.email?.message}
                    password={password}
                    onPasswordChange={(value) => {
                        const event = { target: { name: "password", value } } as React.ChangeEvent<HTMLInputElement>;
                        register("password").onChange(event);
                    }}
                    passwordError={errors.password?.message}
                    showPassword={formUi.passwordVisible}
                    onTogglePassword={onTogglePassword}
                    confirmPassword={confirmPassword}
                    onConfirmPasswordChange={(value) => {
                        const event = { target: { name: "confirmPassword", value } } as React.ChangeEvent<HTMLInputElement>;
                        register("confirmPassword").onChange(event);
                    }}
                    confirmPasswordError={errors.confirmPassword?.message}
                    showConfirmPassword={formUi.confirmPasswordVisible}
                    onToggleConfirmPassword={onToggleConfirmPassword}
                    onSubmit={onSubmit}
                    submitting={formUi.loading}
                    canSubmit={formUi.valid}
                    legalText="Al crear una cuenta, recibirás un email de verificación"
                />
            </div>

            <AuthFooter
                showToggle={true}
                toggleText="¿Ya tenés cuenta?"
                toggleLinkText="Iniciá sesión"
                onToggleClick={onGoToLogin}
                showBackToHome={false}
            />
        </AuthLayout>
    );
}
