'use client';

import { useRouter } from 'next/navigation';
import AuthStatusIcon from './AuthStatusIcon';
import AuthResultActions from './AuthResultActions';
import { useVerifyEmailFlow } from './useVerifyEmailFlow';
import { resolveVerifyEmailLoginPath } from '@/lib/client/verifyEmailLoginPath';

interface VerifyEmailContentProps {
    oobCode: string | null;
    /** URL de retorno del mail (`continueUrl` de Firebase). */
    continueUrl: string | null;
}

export default function VerifyEmailContent({ oobCode, continueUrl }: VerifyEmailContentProps) {
    const router = useRouter();
    const { status, error, linkExpired } = useVerifyEmailFlow(oobCode);
    const goToLogin = () =>
        router.push(resolveVerifyEmailLoginPath(continueUrl, window.location.origin));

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
                <AuthResultActions
                    status={status}
                    goToLogin={goToLogin}
                    errorAction={linkExpired ? { kind: 'none' } : { kind: 'retry' }}
                />
            </div>
        </div>
    );
}
