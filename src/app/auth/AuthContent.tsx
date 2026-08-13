'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import AuthActionShell from './AuthActionShell';
import VerifyEmailContent from './VerifyEmailContent';
import ResetPasswordContent from './ResetPasswordContent';

export default function AuthContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const mode = searchParams.get('mode');
    const oobCode = searchParams.get('oobCode');

    if (mode === 'verifyEmail') {
        return (
            <AuthActionShell title="Verificación de email">
                <VerifyEmailContent oobCode={oobCode} />
            </AuthActionShell>
        );
    }

    if (mode === 'resetPassword') {
        return (
            <AuthActionShell title="Restablecer contraseña">
                <ResetPasswordContent oobCode={oobCode} />
            </AuthActionShell>
        );
    }

    return (
        <AuthActionShell title="Autenticación">
            <div className="text-center mb-8">
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <AlertCircle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                    <p className="text-yellow-700">
                        No hay ninguna acción de autenticación para procesar.
                    </p>
                </div>
                <Button
                    onClick={() => router.push('/login')}
                    variant="primary"
                    fullWidth
                    size="md"
                    rounded="full"
                    className="shadow-lg"
                >
                    Ir al login
                </Button>
            </div>
        </AuthActionShell>
    );
}
