"use client";

import { useState } from 'react';
import { ChevronDown, Mail } from 'lucide-react';
import { UseFormRegister, FieldErrors, UseFormWatch } from 'react-hook-form';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { AUTH_BRAND_COPY } from '@/components/auth/authBrandCopy';
import { SocialButton } from '@/components/auth/SocialButton';
import { RegisterEmailForm } from '@/components/auth/RegisterEmailForm';
import { AuthFooter } from '@/components/auth/AuthFooter';
import { AuthDivider } from '@/components/auth/AuthDivider';
import {
    LOOPIN_INTRO_YOUTUBE_ID,
    YoutubeEmbedPlayer,
} from '@/components/media/YoutubeEmbedPlayer';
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
    const [emailOpen, setEmailOpen] = useState(false);

    const email = watch('email') || '';
    const password = watch('password') || '';
    const confirmPassword = watch('confirmPassword') || '';

    const emailForm = (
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
    );

    const googleButton = (
        <SocialButton
            onClick={() => {
                setEncargadoRegisterIntent();
                void googleLogin.handleGoogleLogin();
            }}
            isLoading={googleLogin.isLoggingInWithGoogle}
            label="Continuar con Google"
        />
    );

    return (
        <AuthLayout
            mobileTitle="Registrá tu negocio"
            mobileSubtitle="Paso 1 de 3 — creá tu cuenta con email verificado"
            desktopTitle="Registrá tu negocio"
            desktopSubtitle="Paso 1 de 3 — creá tu cuenta con email verificado"
            brandEyebrow={AUTH_BRAND_COPY.encargadoStep1.eyebrow}
            brandHeadline={[...AUTH_BRAND_COPY.encargadoStep1.headline]}
            brandVideoId={LOOPIN_INTRO_YOUTUBE_ID}
            onBackToHome={onGoToHome}
        >
            {/* Mobile: Google + Email (expand animado) + video abajo */}
            <div className="flex w-full flex-col gap-3 sm:hidden">
                {googleButton}

                <AuthDivider label="o inicia con…" />

                <button
                    type="button"
                    onClick={() => setEmailOpen((open) => !open)}
                    aria-expanded={emailOpen}
                    className="flex h-11 w-full items-center justify-between gap-3 rounded-lg border border-[var(--lp-color-border,#E5E1EB)] bg-[var(--lp-color-surface,#FFFFFF)] px-4 text-sm font-medium text-[var(--lp-color-text,#1B1820)] transition-colors [@media(hover:hover)]:hover:bg-[var(--lp-color-surface-subtle,#F7F5FA)]"
                >
                    <span className="flex items-center gap-2.5">
                        <Mail className="h-4 w-4 shrink-0 text-[var(--gray-500)]" aria-hidden />
                        Continuar con email
                    </span>
                    <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--gray-400)] transition-transform duration-300 ease-out ${
                            emailOpen ? "rotate-180" : "rotate-0"
                        }`}
                        aria-hidden
                    />
                </button>

                <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        emailOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                >
                    <div className="overflow-hidden p-0.5 -m-0.5">
                        <div
                            className={`flex flex-col gap-4 pt-1 transition-opacity duration-300 ease-out ${
                                emailOpen ? "opacity-100" : "opacity-0"
                            }`}
                        >
                            {emailForm}
                        </div>
                    </div>
                </div>

                <div className="pt-2">
                    <p className="mb-2 text-center text-xs font-medium uppercase tracking-wide text-[var(--gray-500)]">
                        Qué es Loopin
                    </p>
                    <YoutubeEmbedPlayer
                        videoId={LOOPIN_INTRO_YOUTUBE_ID}
                        title="Qué es Loopin"
                        className="mx-auto max-w-[280px]"
                    />
                </div>
            </div>

            {/* Desktop / tablet: flujo clásico (video va en el panel izquierdo) */}
            <div className="hidden w-full flex-col gap-4 sm:flex">
                {googleButton}
                <AuthDivider />
                {emailForm}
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
