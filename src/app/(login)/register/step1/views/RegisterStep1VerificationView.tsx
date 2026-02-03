"use client";

import Link from "next/link";
import { Mail, CheckCircle, RefreshCw } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthFooter } from "@/components/auth/AuthFooter";

interface RegisterStep1VerificationViewProps {
    email: string;
    isCheckingVerification: boolean;
    canResendEmail: boolean;
    timeLeft: number;
    onCheckVerification: () => void;
    onResendEmail: () => void;
    onGoToLogin: () => void;
    onGoToHome?: () => void;
}

export function RegisterStep1VerificationView({
    email,
    isCheckingVerification,
    canResendEmail,
    timeLeft,
    onCheckVerification,
    onResendEmail,
    onGoToLogin,
    onGoToHome,
}: RegisterStep1VerificationViewProps) {
    return (
        <AuthLayout
            mobileTitle="Verificá tu email"
            mobileSubtitle="Revisá tu bandeja de entrada y hacé clic en el enlace"
            desktopTitle="Verificá tu email"
            desktopSubtitle="Revisá tu bandeja de entrada y hacé clic en el enlace"
            onBackToHome={onGoToHome}
        >
            <div className="w-full flex flex-col gap-4">
                {/* Icono y email */}
                <div className="flex flex-col items-center gap-3 text-center">
                    <div className="w-16 h-16 lg:w-20 lg:h-20 bg-purple-100 rounded-full flex items-center justify-center">
                        <Mail className="w-8 h-8 lg:w-10 lg:h-10 text-[var(--violet)]" />
                    </div>
                    <p className="text-sm lg:text-base text-gray-600">
                        Te enviamos un enlace de verificación a:
                    </p>
                    <p className="font-semibold text-[var(--violet)] text-sm lg:text-base break-all">
                        {email}
                    </p>
                </div>

                {/* Instrucciones */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 lg:p-4">
                    <p className="text-xs lg:text-sm text-purple-700">
                        1. Revisá tu bandeja de entrada (y spam)<br />
                        2. Hacé clic en el enlace de verificación<br />
                        3. Volvé acá y verificá manualmente
                    </p>
                </div>

                {isCheckingVerification ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-4 text-[var(--violet)]">
                        <SpinnerLoader color="text-[var(--violet)]" size="h-5 w-5" />
                        <span className="text-sm lg:text-base">Verificando...</span>
                    </div>
                ) : (
                    <div className="space-y-2 lg:space-y-3">
                        <Button
                            onClick={onCheckVerification}
                            variant="primary"
                            fullWidth
                            size="md"
                            rounded="full"
                            className="shadow-lg flex items-center justify-center"
                        >
                            <CheckCircle size={16} className="mr-2" />
                            <span className="text-sm lg:text-base">Ya verifiqué mi email</span>
                        </Button>

                        <Button
                            onClick={onResendEmail}
                            variant="outline"
                            fullWidth
                            size="md"
                            rounded="full"
                            className="flex items-center justify-center"
                            disabled={!canResendEmail}
                        >
                            <RefreshCw size={16} className="mr-2" />
                            <span className="text-sm lg:text-base">
                                {!canResendEmail
                                    ? `Reenviar email (${timeLeft}s)`
                                    : "Reenviar email"}
                            </span>
                        </Button>
                    </div>
                )}

                {/* Soporte */}
                <div className="text-center text-xs lg:text-sm text-gray-500 pt-1">
                    <p>¿Problemas con la verificación?</p>
                    <Link
                        href="/contact"
                        className="text-[var(--violet)] hover:text-purple-800 font-semibold"
                    >
                        Contactar soporte
                    </Link>
                </div>

                {!canResendEmail && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="text-xs text-yellow-700">
                            💡 Para evitar spam, hay un límite en el reenvío de emails.
                            Si seguís teniendo problemas, esperá unos minutos o contactá soporte.
                        </p>
                    </div>
                )}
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
