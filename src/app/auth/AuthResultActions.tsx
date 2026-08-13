'use client';

import Button from '@/components/ui/buttons/Button';
import type { AuthFlowStatus } from './authFlowTypes';

interface AuthResultActionsProps {
    status: AuthFlowStatus;
    goToLogin: () => void;
}

/** Botones de cierre compartidos entre verifyEmail y resetPassword: solo se renderizan en done/error. */
export default function AuthResultActions({ status, goToLogin }: AuthResultActionsProps) {
    if (status === 'done') {
        return (
            <Button
                onClick={goToLogin}
                variant="primary"
                fullWidth
                size="md"
                rounded="full"
                className="shadow-lg"
            >
                Ir al login
            </Button>
        );
    }

    if (status === 'error') {
        return (
            <div className="space-y-3">
                <Button
                    onClick={() => window.location.reload()}
                    variant="primary"
                    fullWidth
                    size="md"
                    rounded="full"
                    className="shadow-lg"
                >
                    Intentar nuevamente
                </Button>
                <Button
                    onClick={goToLogin}
                    variant="secondary"
                    fullWidth
                    size="md"
                    rounded="full"
                >
                    Ir al login
                </Button>
            </div>
        );
    }

    return null;
}
