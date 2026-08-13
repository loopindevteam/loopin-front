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
            ? 'Tu email fue verificado. Ya podés iniciar sesión.'
            : status === 'error'
                ? error
                : 'Procesando tu solicitud...';

    return (
        <div className="flex flex-col items-center gap-6 text-center">
            <AuthStatusIcon status={status} />
            <p className="text-sm text-[var(--gray-600)] sm:text-base">{statusMessage}</p>
            <div className="w-full">
                <AuthResultActions status={status} goToLogin={() => router.push('/login')} />
            </div>
        </div>
    );
}
