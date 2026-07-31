"use client";
import { AlertCircle, RefreshCw } from "lucide-react";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import Button from "@/components/ui/buttons/Button";
import Input from "@/components/ui/inputs/Input";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SocialButton } from "@/components/auth/SocialButton";
import { ExpandableEmailForm } from "@/components/auth/ExpandableEmailForm";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AuthDivider } from "@/components/auth/AuthDivider";
import { LoginFormData } from "@/hooks/useLoginForm";

/**
 * Componente presentacional puro para el Login
 * Responsabilidad única: renderizar la UI
 * NO contiene lógica de negocio, estado, efectos ni validaciones
 */
export interface LoginPageViewProps {
    // Estado de carga
    isLoading: boolean;

    // Datos del formulario
    formData: LoginFormData;
    showPassword: boolean;
    isSubmitting: boolean;
    canSubmit: boolean;

    // Handlers del formulario
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onTogglePassword: () => void;
    onSubmit: () => void;

    // Estado de Google login
    isLoggingInWithGoogle: boolean;
    onGoogleLogin: () => void;

    // Estado de verificación de email
    emailNotVerified: boolean;
    onResendVerificationEmail: () => void;
    onCloseAndClean: () => void;

    // Reactivación de cuenta dada de baja
    accountInactive: boolean;
    reactivationPassword: string;
    onReactivationPasswordChange: (value: string) => void;
    isReactivating: boolean;
    canReactivateWithPassword: boolean;
    canReactivateWithGoogle: boolean;
    onReactivateWithPassword: () => void;
    onReactivateWithGoogle: () => void;
    onCloseReactivation: () => void;

    // Navegación
    onNavigateToRegister: () => void;
    onNavigateToHome: () => void;
    onNavigateToForgotPassword?: () => void;
}

export default function LoginPageView({
    isLoading,
    formData,
    showPassword,
    isSubmitting,
    canSubmit,
    onInputChange,
    onTogglePassword,
    onSubmit,
    isLoggingInWithGoogle,
    onGoogleLogin,
    emailNotVerified,
    onResendVerificationEmail,
    onCloseAndClean,
    accountInactive,
    reactivationPassword,
    onReactivationPasswordChange,
    isReactivating,
    canReactivateWithPassword,
    canReactivateWithGoogle,
    onReactivateWithPassword,
    onReactivateWithGoogle,
    onCloseReactivation,
    onNavigateToRegister,
    onNavigateToHome,
    onNavigateToForgotPassword,
}: LoginPageViewProps) {
    // Loading inicial
    if (isLoading) {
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
            onBackToHome={onNavigateToHome}
        >
            {/* Modal de email no verificado */}
            {emailNotVerified && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-auto shadow-xl">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                                <AlertCircle className="w-8 h-8 text-red-600" />
                            </div>
                            <div className="text-center">
                                <h3 className="text-xl font-bold text-red-600">
                                    Email no verificado
                                </h3>
                                <p className="text-gray-600 text-sm">
                                    Necesitas verificar tu email antes de poder iniciar sesión.
                                </p>
                            </div>
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                <p className="text-xs text-yellow-700">
                                    1. Revisá tu bandeja de entrada (y spam)<br />
                                    2. Hacé clic en el enlace de verificación<br />
                                    3. Volvé acá e iniciá sesión nuevamente
                                </p>
                            </div>
                            <div className="flex flex-col gap-2 w-full">
                                <Button
                                    onClick={onResendVerificationEmail}
                                    variant="primary"
                                    fullWidth
                                    size="sm"
                                    rounded="full"
                                    className="flex items-center justify-center"
                                >
                                    <RefreshCw size={14} className="mr-2" />
                                    Reenviar email
                                </Button>

                                <Button
                                    onClick={onCloseAndClean}
                                    variant="outline"
                                    fullWidth
                                    size="sm"
                                    rounded="full"
                                >
                                    Cerrar y limpiar
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal cuenta dada de baja */}
            {accountInactive && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-auto shadow-xl">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                                <AlertCircle className="w-8 h-8 text-amber-600" />
                            </div>
                            <div className="text-center">
                                <h3 className="text-xl font-bold text-[var(--violet)]">
                                    Cuenta desactivada
                                </h3>
                                <p className="text-gray-600 text-sm mt-1">
                                    Tu cuenta está dada de baja. ¿Querés reactivarla? Conservás
                                    perfil, tarjetas y cupones.
                                </p>
                            </div>
                            <div className="flex flex-col gap-3 w-full">
                                {canReactivateWithGoogle ? (
                                    <SocialButton
                                        onClick={onReactivateWithGoogle}
                                        isLoading={isReactivating}
                                    />
                                ) : null}
                                {canReactivateWithPassword ? (
                                    <>
                                        <Input
                                            type="password"
                                            name="reactivationPassword"
                                            placeholder="Tu contraseña"
                                            value={reactivationPassword}
                                            onChange={(e) =>
                                                onReactivationPasswordChange(e.target.value)
                                            }
                                        />
                                        <Button
                                            onClick={onReactivateWithPassword}
                                            variant="primary"
                                            fullWidth
                                            size="sm"
                                            rounded="full"
                                            disabled={isReactivating || !reactivationPassword.trim()}
                                        >
                                            {isReactivating ? "Reactivando..." : "Reactivar cuenta"}
                                        </Button>
                                    </>
                                ) : null}
                                {!canReactivateWithPassword && !canReactivateWithGoogle ? (
                                    <Button
                                        onClick={onReactivateWithGoogle}
                                        variant="primary"
                                        fullWidth
                                        size="sm"
                                        rounded="full"
                                        disabled={isReactivating}
                                    >
                                        Reactivar cuenta
                                    </Button>
                                ) : null}
                                <Button
                                    onClick={onCloseReactivation}
                                    variant="outline"
                                    fullWidth
                                    size="sm"
                                    rounded="full"
                                >
                                    Volver al login
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Form - Solo botones e inputs, sin títulos */}
            <div className="w-full flex flex-col gap-4">
                {/* 1. Acción primaria - Google */}
                <SocialButton
                    onClick={onGoogleLogin}
                    isLoading={isLoggingInWithGoogle}
                />

                {/* Divisor */}
                <AuthDivider />

                {/* 2. Acción secundaria - Email (expandible) */}
                <ExpandableEmailForm
                    email={formData.email}
                    onEmailChange={(value) => onInputChange({ target: { name: "email", value } } as React.ChangeEvent<HTMLInputElement>)}
                    password={formData.password}
                    onPasswordChange={(value) => onInputChange({ target: { name: "password", value } } as React.ChangeEvent<HTMLInputElement>)}
                    showPassword={showPassword}
                    onTogglePassword={onTogglePassword}
                    onSubmit={onSubmit}
                    submitLabel="Iniciar sesión"
                    isSubmitting={isSubmitting}
                    canSubmit={canSubmit}
                    showForgotPassword={true}
                    onForgotPassword={onNavigateToForgotPassword}
                />
            </div>

            {/* Footer */}
            <AuthFooter
                showToggle={true}
                toggleText="¿No tenés cuenta?"
                toggleLinkText="Registrate"
                onToggleClick={onNavigateToRegister}
                showBackToHome={false}
            />
        </AuthLayout>
    );
}
