'use client';

import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import Input from '@/components/ui/inputs/Input';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import AuthStatusIcon from './AuthStatusIcon';
import AuthResultActions from './AuthResultActions';
import { useResetPasswordFlow } from './useResetPasswordFlow';

interface ResetPasswordContentProps {
    oobCode: string | null;
}

export default function ResetPasswordContent({ oobCode }: ResetPasswordContentProps) {
    const router = useRouter();
    const flow = useResetPasswordFlow(oobCode);

    const statusMessage = flow.status === 'processing'
        ? 'Verificando enlace...'
        : flow.status === 'done'
            ? 'Tu contraseña ha sido restablecida correctamente. Serás redirigido al login.'
            : flow.status === 'error'
                ? flow.error
                : flow.showPasswordForm
                    ? 'Ingresá tu nueva contraseña para completar el restablecimiento.'
                    : 'Procesando tu solicitud...';

    return (
        <>
            <div className="text-center mb-8">
                <div className="flex justify-center mb-6">
                    <AuthStatusIcon status={flow.status} />
                </div>

                <p className="text-lg text-gray-700 mb-6">{statusMessage}</p>

                {flow.showPasswordForm && flow.status !== 'done' && (
                    <div className="max-w-md mx-auto space-y-6">
                        <div>
                            <label htmlFor="auth-new-password" className="block text-sm font-semibold text-[var(--violet)] mb-2 text-left">
                                Nueva contraseña
                            </label>
                            <div className="relative">
                                <Input
                                    id="auth-new-password"
                                    name="newPassword"
                                    type={flow.showPassword ? "text" : "password"}
                                    placeholder="Ingresá tu nueva contraseña"
                                    icon={<Lock />}
                                    value={flow.newPassword}
                                    onChange={(e) => flow.setPassword(e.target.value)}
                                />
                                <button type="button"
                                    onClick={flow.togglePassword}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[var(--violet)] hover:text-[var(--violet-200)]"
                                >
                                    {flow.showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 text-left">
                                La contraseña debe tener al menos 6 caracteres
                            </p>
                        </div>

                        <Button
                            onClick={flow.submit}
                            variant="primary"
                            fullWidth
                            size="md"
                            rounded="full"
                            disabled={flow.isLoading || !flow.newPassword || flow.newPassword.length < 6}
                            className="shadow-lg"
                        >
                            {flow.isLoading ? (
                                <div className="flex items-center justify-center space-x-2">
                                    <SpinnerLoader size="h-5 w-5" />
                                    <span>Restableciendo...</span>
                                </div>
                            ) : (
                                "Restablecer contraseña"
                            )}
                        </Button>
                    </div>
                )}
            </div>

            <div className="flex flex-col space-y-4">
                <AuthResultActions status={flow.status} goToLogin={() => router.push('/login')} />
            </div>
        </>
    );
}
