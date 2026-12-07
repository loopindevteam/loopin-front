'use client';

import Button from '@/components/ui/buttons/Button';
import { authPrimary, authOutline } from '@/components/ui/buttons/buttonPresets';
import type { AuthFlowStatus } from './authFlowTypes';

interface AuthResultActionsProps {
    status: AuthFlowStatus;
    goToLogin: () => void;
    /**
     * Qué ofrecer ante un error: reintentar (recarga la página), pedir un
     * enlace nuevo o solo volver al login (un enlace vencido no se arregla
     * reintentando).
     */
    errorAction?: { kind: 'retry' } | { kind: 'newLink'; onClick: () => void } | { kind: 'none' };
}

/** Botones de cierre compartidos entre verifyEmail y resetPassword: solo se renderizan en done/error. */
export default function AuthResultActions({
    status,
    goToLogin,
    errorAction = { kind: 'retry' },
}: AuthResultActionsProps) {
    if (status === 'done') {
        return (
            <Button onClick={goToLogin} {...authPrimary}>
                Ir al login
            </Button>
        );
    }

    if (status === 'error') {
        return (
            <div className="flex w-full flex-col gap-2">
                {errorAction.kind === 'retry' ? (
                    <Button onClick={() => window.location.reload()} {...authPrimary}>
                        Intentar de nuevo
                    </Button>
                ) : null}
                {errorAction.kind === 'newLink' ? (
                    <Button onClick={errorAction.onClick} {...authPrimary}>
                        Pedir un enlace nuevo
                    </Button>
                ) : null}
                <Button onClick={goToLogin} {...authOutline}>
                    Ir al login
                </Button>
            </div>
        );
    }

    return null;
}
