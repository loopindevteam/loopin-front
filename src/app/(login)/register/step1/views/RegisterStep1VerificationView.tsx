"use client";

import { Mail, CheckCircle, RefreshCw } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import { authPrimary, authOutline } from "@/components/ui/buttons/buttonPresets";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AUTH_BRAND_COPY } from "@/components/auth/authBrandCopy";
import { AuthFooter } from "@/components/auth/AuthFooter";
import useWhp from "@/components/landing/hooks/useWhp";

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
    const { sendMessage: contactSupport } = useWhp({
        message: "Hola, tengo problemas con la verificación de email en Loopin",
    });

    return (
        <AuthLayout
            mobileTitle="Verificá tu email"
            mobileSubtitle="Revisá tu bandeja de entrada y hacé clic en el enlace"
            desktopTitle="Verificá tu email"
            desktopSubtitle="Revisá tu bandeja de entrada y hacé clic en el enlace"
            brandEyebrow={AUTH_BRAND_COPY.registerVerification.eyebrow}
            brandHeadline={[...AUTH_BRAND_COPY.registerVerification.headline]}
            onBackToHome={onGoToHome}
        >
            <div className="w-full flex flex-col gap-4">
                {/* Icono y email */}
                <div className="flex flex-col items-center gap-3 text-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-purple-100 rounded-full flex items-center justify-center">
                        <Mail className="w-8 h-8 md:w-10 md:h-10 text-[var(--violet)]" />
                    </div>
                    <p className="text-sm md:text-base text-gray-600">
                        Te enviamos un enlace de verificación a:
                    </p>
                    <p className="font-semibold text-[var(--violet)] text-sm md:text-base break-all">
                        {email}
                    </p>
                </div>

                {/* Instrucciones */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 md:p-4">
                    <p className="text-xs md:text-sm text-purple-700">
                        1. Revisá tu bandeja de entrada (y spam)<br />
                        2. Hacé clic en el enlace de verificación<br />
                        3. Volvé acá y verificá manualmente
                    </p>
                </div>

                {isCheckingVerification ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-4 text-[var(--violet)]">
                        <SpinnerLoader color="text-[var(--violet)]" size="h-5 w-5" />
                        <span className="text-sm md:text-base">Verificando...</span>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <Button {...authPrimary} onClick={onCheckVerification}>
                            <CheckCircle size={16} className="mr-2" />
                            Ya verifiqué mi email
                        </Button>

                        <Button
                            {...authOutline}
                            onClick={onResendEmail}
                            disabled={!canResendEmail}
                        >
                            <RefreshCw size={16} className="mr-2" />
                            <span className="text-sm">
                                {!canResendEmail
                                    ? `Reenviar email (${timeLeft}s)`
                                    : "Reenviar email"}
                            </span>
                        </Button>
                    </div>
                )}

                {/* Soporte → WhatsApp (fallback hasta que exista /contact) */}
                <div className="text-center text-xs md:text-sm text-gray-500 pt-1">
                    <p>¿Problemas con la verificación?</p>
                    <button
                        type="button"
                        onClick={contactSupport}
                        className="font-semibold text-[var(--violet)] hover:text-purple-800"
                    >
                        Contactar soporte
                    </button>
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
