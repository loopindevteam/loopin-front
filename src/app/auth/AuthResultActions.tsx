'use client';

import Button from '@/components/ui/buttons/Button';
import { authPrimary, authOutline } from '@/components/ui/buttons/buttonPresets';
import type { AuthFlowStatus } from './authFlowTypes';

interface AuthResultActionsProps {
    status: AuthFlowStatus;
    goToLogin: () => void;
}

/** Botones de cierre compartidos entre verifyEmail y resetPassword: solo se renderizan en done/error. */
export default function AuthResultActions({ status, goToLogin }: AuthResultActionsProps) {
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
                <Button onClick={() => window.location.reload()} {...authPrimary}>
                    Intentar nuevamente
                </Button>
                <Button onClick={goToLogin} {...authOutline}>
                    Ir al login
                </Button>
            </div>
        );
    }

    return null;
}
