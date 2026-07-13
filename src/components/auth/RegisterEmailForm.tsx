"use client";

import { EmailCredentialFields } from "@/components/auth/EmailCredentialFields";

interface RegisterEmailFormProps {
    email: string;
    onEmailChange: (value: string) => void;
    emailError?: string;
    password: string;
    onPasswordChange: (value: string) => void;
    passwordError?: string;
    showPassword: boolean;
    onTogglePassword: () => void;
    confirmPassword: string;
    onConfirmPasswordChange: (value: string) => void;
    confirmPasswordError?: string;
    showConfirmPassword: boolean;
    onToggleConfirmPassword: () => void;
    onSubmit: () => void;
    submitLabel?: string;
    submitting: boolean;
    canSubmit: boolean;
    legalText?: string;
}

export function RegisterEmailForm({
    email,
    onEmailChange,
    emailError,
    password,
    onPasswordChange,
    passwordError,
    showPassword,
    onTogglePassword,
    confirmPassword,
    onConfirmPasswordChange,
    confirmPasswordError,
    showConfirmPassword,
    onToggleConfirmPassword,
    onSubmit,
    submitLabel = "Crear cuenta",
    submitting,
    canSubmit,
    legalText,
}: RegisterEmailFormProps) {
    return (
        <EmailCredentialFields
            email={email}
            onEmailChange={onEmailChange}
            emailError={emailError}
            password={password}
            onPasswordChange={onPasswordChange}
            passwordError={passwordError}
            visibility={{ password: showPassword, confirmPassword: showConfirmPassword }}
            onTogglePassword={onTogglePassword}
            confirmPassword={confirmPassword}
            onConfirmPasswordChange={onConfirmPasswordChange}
            confirmPasswordError={confirmPasswordError}
            onToggleConfirmPassword={onToggleConfirmPassword}
            submitLabel={submitLabel}
            submitting={submitting}
            canSubmit={canSubmit}
            legalText={legalText}
            onSubmit={onSubmit}
        />
    );
}
