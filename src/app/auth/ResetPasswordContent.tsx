'use client';

import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import FormInput from '@/components/ui/inputs/FormInput';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { authPrimary } from '@/components/ui/buttons/buttonPresets';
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
            ? 'Tu contraseña fue restablecida. Te vamos a llevar al login.'
            : flow.status === 'error'
                ? flow.error
                : flow.showPasswordForm
                    ? 'Ingresá tu nueva contraseña para completar el restablecimiento.'
                    : 'Procesando tu solicitud...';

    return (
        <div className="flex flex-col items-center gap-6 text-center">
            <AuthStatusIcon status={flow.status} />
            <p className="text-sm text-[var(--gray-600)] sm:text-base">{statusMessage}</p>

            {flow.showPasswordForm && flow.status !== 'done' && !flow.linkExpired ? (
                <div className="w-full space-y-4 text-left">
                    <FormInput
                        id="auth-new-password"
                        name="newPassword"
                        type={flow.showPassword ? 'text' : 'password'}
                        label="Nueva contraseña"
                        placeholder="Mínimo 6 caracteres"
                        value={flow.newPassword}
                        onChange={(e) => flow.setPassword(e.target.value)}
                        helpText="La contraseña debe tener al menos 6 caracteres"
                        suffix={
                            <button
                                type="button"
                                onClick={flow.togglePassword}
                                className="text-[var(--violet)] transition-colors hover:text-[var(--violet-200)]"
                                aria-label={flow.showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                            >
                                {flow.showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        }
                    />

                    <Button
                        onClick={flow.submit}
                        {...authPrimary}
                        disabled={flow.isLoading || !flow.newPassword || flow.newPassword.length < 6}
                    >
                        {flow.isLoading ? (
                            <div className="flex items-center justify-center gap-2">
                                <SpinnerLoader size="h-4 w-4" />
                                <span>Restableciendo...</span>
                            </div>
                        ) : (
                            'Restablecer contraseña'
                        )}
                    </Button>
                </div>
            ) : null}

            <div className="w-full">
                <AuthResultActions
                    status={flow.status}
                    goToLogin={() => router.push('/login')}
                    errorAction={
                        flow.linkExpired
                            ? { kind: 'newLink', onClick: () => router.push('/forgot-password') }
                            : flow.showPasswordForm
                              ? { kind: 'none' }
                              : { kind: 'retry' }
                    }
                />
            </div>
        </div>
    );
}
