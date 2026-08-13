'use client';

import { useRouter } from 'next/navigation';
import AuthStatusIcon from './AuthStatusIcon';
import AuthResultActions from './AuthResultActions';
import { useVerifyEmailFlow } from './useVerifyEmailFlow';

interface VerifyEmailContentProps {
    oobCode: string | null;
}

export default function VerifyEmailContent({ oobCode }: VerifyEmailContentProps) {
    const router = useRouter();
    const { status, error } = useVerifyEmailFlow(oobCode);

    const statusMessage = status === 'processing'
        ? 'Verificando tu email...'
        : status === 'done'
            ? 'Tu email ha sido verificado correctamente. Ya podés iniciar sesión.'
            : status === 'error'
                ? error
                : 'Procesando tu solicitud...';

    return (
        <>
            <div className="text-center mb-8">
                <div className="flex justify-center mb-6">
                    <AuthStatusIcon status={status} />
                </div>
                <p className="text-lg text-gray-700 mb-6">{statusMessage}</p>
            </div>

            <div className="flex flex-col space-y-4">
                <AuthResultActions status={status} goToLogin={() => router.push('/login')} />
            </div>
        </>
    );
}
