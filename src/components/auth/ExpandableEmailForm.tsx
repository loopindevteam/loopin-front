"use client";

import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import Input from "@/components/ui/inputs/Input";

interface ExpandableEmailFormProps {
    // Email input
    email: string;
    onEmailChange: (value: string) => void;
    emailError?: string;
    
    // Password input
    password: string;
    onPasswordChange: (value: string) => void;
    passwordError?: string;
    showPassword: boolean;
    onTogglePassword: () => void;
    
    // Confirm password (for register)
    confirmPassword?: string;
    onConfirmPasswordChange?: (value: string) => void;
    confirmPasswordError?: string;
    showConfirmPassword?: boolean;
    onToggleConfirmPassword?: () => void;
    
    // Actions
    onSubmit: () => void;
    submitLabel?: string;
    isSubmitting?: boolean;
    canSubmit?: boolean;
    
    // Additional links
    showForgotPassword?: boolean;
    onForgotPassword?: () => void;
    
    // Legal text (for register)
    legalText?: string;
    
    // Control expansion
    expandByDefault?: boolean;
}

export function ExpandableEmailForm({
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
    submitLabel = "Iniciar sesión",
    isSubmitting = false,
    canSubmit = true,
    showForgotPassword = false,
    onForgotPassword,
    legalText,
    expandByDefault = false,
}: ExpandableEmailFormProps) {
    const [isExpanded, setIsExpanded] = useState(expandByDefault);

    useEffect(() => {
        setIsExpanded(expandByDefault);
    }, [expandByDefault]);

    const handleEmailButtonClick = () => {
        setIsExpanded(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    // Si expandByDefault es true, siempre mostrar el form (no colapsable)
    // Si es false, mostrar botón inicial
    if (!isExpanded && !expandByDefault) {
        return (
            <Button
                onClick={handleEmailButtonClick}
                variant="outline"
                className="h-12 text-sm flex items-center justify-center gap-2 font-medium border-[var(--violet)] text-[var(--violet)] hover:bg-[var(--violet)] hover:text-white transition-colors"
                rounded="lg"
                fullWidth
            >
                <Mail size={18} />
                Continuar con Email
            </Button>
        );
    }

    return (
        <form 
            className={`w-full flex flex-col gap-4 ${!expandByDefault ? 'animate-in slide-in-from-top-2 fade-in duration-300' : ''}`}
            onSubmit={handleSubmit}
        >
            {/* Email */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-[var(--black)]">
                    Email
                </label>
                <Input
                    name="email"
                    type="email"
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

            {/* Password */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-[var(--black)]">
                    Contraseña
                </label>
                <div className="relative">
                    <Input
                        name="password"
                        type={showPassword ? "text" : "password"}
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
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>
                {passwordError && (
                    <p className="text-red-500 text-xs mt-1">{passwordError}</p>
                )}
            </div>

            {/* Confirm Password (for register) */}
            {confirmPassword !== undefined && onConfirmPasswordChange && (
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-[var(--black)]">
                        Confirmar contraseña
                    </label>
                    <div className="relative">
                        <Input
                            name="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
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
                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        )}
                    </div>
                    {confirmPasswordError && (
                        <p className="text-red-500 text-xs mt-1">{confirmPasswordError}</p>
                    )}
                </div>
            )}

            {/* Forgot Password Link */}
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

            {/* Submit Button */}
            <Button
                type="submit"
                variant="primary"
                fullWidth
                size="sm"
                rounded="lg"
                disabled={!canSubmit || isSubmitting}
                className="h-11 shadow-sm"
            >
                {isSubmitting ? (
                    <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm">Procesando...</span>
                    </div>
                ) : (
                    <span className="text-sm">{submitLabel}</span>
                )}
            </Button>

            {/* Legal Text */}
            {legalText && (
                <div className="text-center text-xs text-gray-500 mt-2">
                    <p>{legalText}</p>
                </div>
            )}
        </form>
    );
}

