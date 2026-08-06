"use client";

import { UseFormRegister, FieldErrors, UseFormWatch } from 'react-hook-form';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { AUTH_BRAND_COPY } from '@/components/auth/authBrandCopy';
import { SocialButton } from '@/components/auth/SocialButton';
import { RegisterEmailForm } from '@/components/auth/RegisterEmailForm';
import { AuthFooter } from '@/components/auth/AuthFooter';
import { AuthDivider } from '@/components/auth/AuthDivider';
import { Step1Data } from '@/hooks/register/step1/useRegisterStep1Form';
import { setEncargadoRegisterIntent } from '@/lib/auth/registerIntent';
import { useGoogleLogin } from '@/hooks/useGoogleLogin';

export type RegisterFormUi = {
    loading: boolean;
    valid: boolean;
    passwordVisible: boolean;
    confirmPasswordVisible: boolean;
};

interface EncargadoRegisterStep1FormViewProps {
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

export function EncargadoRegisterStep1FormView({
    register,
    watch,
    errors,
    formUi,
    onTogglePassword,
    onToggleConfirmPassword,
    onSubmit,
    onGoToLogin,
    onGoToHome,
}: EncargadoRegisterStep1FormViewProps) {
    const googleLogin = useGoogleLogin();

    const email = watch('email') || '';
    const password = watch('password') || '';
    const confirmPassword = watch('confirmPassword') || '';

    return (
        <AuthLayout
            mobileTitle="Registrá tu negocio"
            mobileSubtitle="Paso 1 de 3 — creá tu cuenta con email verificado"
            desktopTitle="Registrá tu negocio"
            desktopSubtitle="Paso 1 de 3 — creá tu cuenta con email verificado"
            brandEyebrow={AUTH_BRAND_COPY.encargadoStep1.eyebrow}
            brandHeadline={[...AUTH_BRAND_COPY.encargadoStep1.headline]}
            onBackToHome={onGoToHome}
        >
            <div className="w-full flex flex-col gap-4">
                <SocialButton
                    onClick={() => {
                        setEncargadoRegisterIntent();
                        void googleLogin.handleGoogleLogin();
                    }}
                    isLoading={googleLogin.isLoggingInWithGoogle}
                    label="Continuar con Google"
                />

                <AuthDivider />

                <RegisterEmailForm
                    email={email}
                    onEmailChange={(value) => {
                        const event = {
                            target: { name: 'email', value },
                        } as React.ChangeEvent<HTMLInputElement>;
                        register('email').onChange(event);
                    }}
                    emailError={errors.email?.message}
                    password={password}
                    onPasswordChange={(value) => {
                        const event = {
                            target: { name: 'password', value },
                        } as React.ChangeEvent<HTMLInputElement>;
                        register('password').onChange(event);
                    }}
                    passwordError={errors.password?.message}
                    showPassword={formUi.passwordVisible}
                    onTogglePassword={onTogglePassword}
                    confirmPassword={confirmPassword}
                    onConfirmPasswordChange={(value) => {
                        const event = {
                            target: { name: 'confirmPassword', value },
                        } as React.ChangeEvent<HTMLInputElement>;
                        register('confirmPassword').onChange(event);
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
                showToggle
                toggleText="¿Ya tenés cuenta?"
                toggleLinkText="Iniciá sesión"
                onToggleClick={onGoToLogin}
                showBackToHome={false}
            />
        </AuthLayout>
    );
}
