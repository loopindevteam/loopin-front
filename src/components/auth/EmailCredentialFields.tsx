"use client";

import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import { authPrimary } from "@/components/ui/buttons/buttonPresets";
import Input from "@/components/ui/inputs/Input";

export type PasswordVisibility = {
    password: boolean;
    confirmPassword?: boolean;
};

interface EmailCredentialFieldsProps {
    email: string;
    onEmailChange: (value: string) => void;
    emailError?: string;
    password: string;
    onPasswordChange: (value: string) => void;
    passwordError?: string;
    visibility: PasswordVisibility;
    onTogglePassword: () => void;
    confirmPassword?: string;
    onConfirmPasswordChange?: (value: string) => void;
    confirmPasswordError?: string;
    onToggleConfirmPassword?: () => void;
    showForgotPassword?: boolean;
    onForgotPassword?: () => void;
    submitLabel: string;
    submitting: boolean;
    canSubmit: boolean;
    legalText?: string;
    animateEntry?: boolean;
    onSubmit: () => void;
}

export function EmailCredentialFields({
    email,
    onEmailChange,
    emailError,
    password,
    onPasswordChange,
    passwordError,
    visibility,
    onTogglePassword,
    confirmPassword,
    onConfirmPasswordChange,
    confirmPasswordError,
    onToggleConfirmPassword,
    showForgotPassword = false,
    onForgotPassword,
    submitLabel,
    submitting,
    canSubmit,
    legalText,
    animateEntry = false,
    onSubmit,
}: EmailCredentialFieldsProps) {
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <form
            className={`w-full flex flex-col gap-4 ${animateEntry ? 'animate-in slide-in-from-top-2 fade-in duration-300' : ''}`}
            onSubmit={handleSubmit}
        >
            <div className="flex flex-col gap-2">
                <label htmlFor="login-email" className="text-xs font-medium text-[var(--black)]">
                    Email
                </label>
                <Input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    placeholder="Ingresá tu email"
                    icon={<Mail size={16} />}
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    variant={emailError ? "error" : "minimal"}
                    className="h-11 text-sm"
                />
                {emailError && (
                    <p className="text-red-500 text-xs mt-1">{emailError}</p>
                )}
            </div>

            <div className="flex flex-col gap-2">
                <label htmlFor="login-password" className="text-xs font-medium text-[var(--black)]">
                    Contraseña
                </label>
                <div className="relative">
                    <Input
                        id="login-password"
                        name="password"
                        type={visibility.password ? "text" : "password"}
                        autoComplete={confirmPassword !== undefined ? "new-password" : "current-password"}
                        placeholder="Ingresá tu contraseña"
                        icon={<Lock size={16} />}
                        value={password}
                        onChange={(e) => onPasswordChange(e.target.value)}
                        variant={passwordError ? "error" : "minimal"}
                        className="h-11 text-sm"
                    />
                    <button
                        type="button"
                        onClick={onTogglePassword}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[var(--violet)] transition-colors"
                    >
                        {visibility.password ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>
                {passwordError && (
                    <p className="text-red-500 text-xs mt-1">{passwordError}</p>
                )}
            </div>

            {confirmPassword !== undefined && onConfirmPasswordChange && (
                <div className="flex flex-col gap-2">
                    <label htmlFor="login-confirm-password" className="text-xs font-medium text-[var(--black)]">
                        Confirmar contraseña
                    </label>
                    <div className="relative">
                        <Input
                            id="login-confirm-password"
                            name="confirmPassword"
                            type={visibility.confirmPassword ? "text" : "password"}
                            autoComplete="new-password"
                            placeholder="Confirmá tu contraseña"
                            icon={<Lock size={16} />}
                            value={confirmPassword}
                            onChange={(e) => onConfirmPasswordChange(e.target.value)}
                            variant={confirmPasswordError ? "error" : "minimal"}
                            className="h-11 text-sm"
                        />
                        {onToggleConfirmPassword && (
                            <button
                                type="button"
                                onClick={onToggleConfirmPassword}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[var(--violet)] transition-colors"
                            >
                                {visibility.confirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        )}
                    </div>
                    {confirmPasswordError && (
                        <p className="text-red-500 text-xs mt-1">{confirmPasswordError}</p>
                    )}
                </div>
            )}

            {showForgotPassword && onForgotPassword && (
                <div className="flex items-center justify-end">
                    <button
                        type="button"
                        onClick={onForgotPassword}
                        className="text-[var(--violet)] hover:text-[var(--violet-200)] text-xs font-medium transition-colors"
                    >
                        ¿Olvidaste tu contraseña?
                    </button>
                </div>
            )}

            <Button
                {...authPrimary}
                type="submit"
                disabled={!canSubmit}
                loading={submitting}
            >
                {submitLabel}
            </Button>

            {legalText && (
                <div className="text-center text-xs text-gray-500 mt-2">
                    <p>{legalText}</p>
                </div>
            )}
        </form>
    );
}
