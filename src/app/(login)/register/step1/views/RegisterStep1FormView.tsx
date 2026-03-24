"use client";

import { UseFormRegister, FieldErrors, UseFormWatch } from "react-hook-form";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SocialButton } from "@/components/auth/SocialButton";
import { ExpandableEmailForm } from "@/components/auth/ExpandableEmailForm";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AuthDivider } from "@/components/auth/AuthDivider";
import { Step1Data } from "../hooks/useRegisterStep1Form";
import { useGoogleLogin } from "@/hooks/useGoogleLogin";

interface RegisterStep1FormViewProps {
    register: UseFormRegister<Step1Data>;
    watch: UseFormWatch<Step1Data>;
    errors: FieldErrors<Step1Data>;
    isValid: boolean;
    isLoading: boolean;
    showPassword: boolean;
    showConfirmPassword: boolean;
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
    isValid,
    isLoading,
    showPassword,
    showConfirmPassword,
    onTogglePassword,
    onToggleConfirmPassword,
    onSubmit,
    onGoToLogin,
    onGoToHome,
}: RegisterStep1FormViewProps) {
    const googleLogin = useGoogleLogin();
    
    // Watch form values
    const email = watch("email") || "";
    const password = watch("password") || "";
    const confirmPassword = watch("confirmPassword") || "";

    return (
        <AuthLayout
            mobileTitle="Crear cuenta"
            mobileSubtitle="Registrate con Google en segundos"
            desktopTitle="Crear cuenta"
            desktopSubtitle="Registrate con Google en segundos"
            onBackToHome={onGoToHome}
        >
            {/* Form - Solo botones e inputs, sin títulos */}
            <div className="w-full flex flex-col gap-4">
                {/* 1. Acción primaria - Google */}
                <SocialButton
                    onClick={googleLogin.handleGoogleLogin}
                    isLoading={googleLogin.isLoggingInWithGoogle}
                    label="Continuar con Google"
                />

                {/* Divisor */}
                <AuthDivider />

                {/* 2. Acción secundaria - Email (siempre desplegado en Register) */}
                <ExpandableEmailForm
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
                    showPassword={showPassword}
                    onTogglePassword={onTogglePassword}
                    confirmPassword={confirmPassword}
                    onConfirmPasswordChange={(value) => {
                        const event = { target: { name: "confirmPassword", value } } as React.ChangeEvent<HTMLInputElement>;
                        register("confirmPassword").onChange(event);
                    }}
                    confirmPasswordError={errors.confirmPassword?.message}
                    showConfirmPassword={showConfirmPassword}
                    onToggleConfirmPassword={onToggleConfirmPassword}
                    onSubmit={onSubmit}
                    submitLabel="Crear cuenta"
                    isSubmitting={isLoading}
                    canSubmit={isValid}
                    legalText="Al crear una cuenta, recibirás un email de verificación"
                    expandByDefault={true}
                />
            </div>

            {/* Footer */}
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
