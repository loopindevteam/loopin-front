"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import { authPrimary, authOutline } from "@/components/ui/buttons/buttonPresets";

export interface EmailVerificationModalProps {
    open: boolean;
    onResend: () => void;
    onClose: () => void;
    title?: string;
    description?: string;
}

export function EmailVerificationModal({
    open,
    onResend,
    onClose,
    title = "Email no verificado",
    description = "Necesitás verificar tu email antes de poder continuar.",
}: EmailVerificationModalProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-auto shadow-xl">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                        <AlertCircle className="w-8 h-8 text-red-600" />
                    </div>
                    <div className="text-center">
                        <h3 className="text-xl font-bold text-red-600">{title}</h3>
                        <p className="text-gray-600 text-sm">{description}</p>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 w-full">
                        <p className="text-xs text-yellow-700">
                            1. Revisá tu bandeja de entrada (y spam)
                            <br />
                            2. Hacé clic en el enlace de verificación
                            <br />
                            3. Volvé acá e iniciá sesión nuevamente
                        </p>
                    </div>
                    <div className="flex flex-col gap-2 w-full">
                        <Button {...authPrimary} onClick={onResend}>
                            <RefreshCw size={14} className="mr-2" />
                            Reenviar email
                        </Button>
                        <Button {...authOutline} onClick={onClose}>
                            Cerrar y limpiar
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
