import { Mail, CheckCircle, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/buttons/Button";
import SpinnerLoader from "@/components/ui/SpinerLoader";

interface RegisterStep1VerificationViewProps {
    email: string;
    isCheckingVerification: boolean;
    canResendEmail: boolean;
    timeLeft: number;
    onCheckVerification: () => void;
    onResendEmail: () => void;
}

export function RegisterStep1VerificationView({
    email,
    isCheckingVerification,
    canResendEmail,
    timeLeft,
    onCheckVerification,
    onResendEmail,
}: RegisterStep1VerificationViewProps) {
    const router = useRouter();

    return (
        <div className="text-center space-y-6 mt-20">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-10 h-10 text-[var(--violet)]" />
            </div>

            <div>
                <h2 className="text-2xl font-bold text-[var(--violet)] mb-2">
                    Verificá tu email
                </h2>
                <p className="text-gray-600">
                    Te enviamos un enlace de verificación a:
                </p>
                <p className="font-semibold text-[var(--violet)] mt-1">
                    {email}
                </p>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-sm text-purple-700">
                    1. Revisá tu bandeja de entrada (y spam)<br />
                    2. Hacé clic en el enlace de verificación<br />
                    3. Volvé acá y verificá manualmente
                </p>
            </div>

            {isCheckingVerification ? (
                <div className="flex items-center justify-center space-x-2 text-[var(--violet)] flex-col">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-5 w-5" />
                    <span>Verificando...</span>
                </div>
            ) : (
                <div className="space-y-3">
                    {/* Botón de verificación manual */}
                    <Button
                        onClick={onCheckVerification}
                        variant="primary"
                        fullWidth
                        size="md"
                        rounded="full"
                        className="shadow-lg flex items-center justify-center"
                    >
                        <CheckCircle size={16} className="mr-2" />
                        Ya verifiqué mi email
                    </Button>

                    {/* Botón de reenvío con cooldown */}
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
                        {!canResendEmail
                            ? `Reenviar email (${timeLeft}s)`
                            : "Reenviar email"
                        }
                    </Button>

                    {/* Botón para ir al login */}
                    <Button
                        onClick={() => router.push("/login")}
                        variant="link"
                        fullWidth
                        size="md"
                        rounded="full"
                        className="flex items-center justify-center"
                    >
                        Ir al login
                    </Button>
                </div>
            )}

            <div className="text-center text-sm text-gray-500">
                <p>¿Problemas con la verificación?</p>
                <button
                    onClick={() => router.push("/contact")}
                    className="text-[var(--violet)] hover:text-purple-800 font-semibold"
                >
                    Contactar soporte
                </button>
            </div>

            {/* Información adicional sobre cooldown */}
            {!canResendEmail && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-xs text-yellow-700">
                        💡 Para evitar spam, hay un límite en el reenvío de emails.
                        Si seguís teniendo problemas, esperá unos minutos o contactá soporte.
                    </p>
                </div>
            )}
        </div>
    );
}

