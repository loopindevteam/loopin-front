'use client';

import { useEffect, useState } from 'react';
import { applyActionCode } from 'firebase/auth';
import toast from 'react-hot-toast';
import { auth } from '@/auth/firebase';
import { isUnusableActionLinkError } from '@loopin/auth-core';
import { authErrorMessage } from '@/lib/auth/authErrorMessage';
import { logger } from '@/utils/logger';
import type { AuthFlowStatus } from './authFlowTypes';

interface VerifyEmailFlowState {
    status: AuthFlowStatus;
    error: string;
    /** El enlace venció, ya se usó o la cuenta no existe: reintentar no sirve. */
    linkExpired: boolean;
}

const INITIAL_STATE: VerifyEmailFlowState = { status: 'idle', error: '', linkExpired: false };

export function useVerifyEmailFlow(oobCode: string | null): VerifyEmailFlowState {
    const [state, setState] = useState<VerifyEmailFlowState>(INITIAL_STATE);

    useEffect(() => {
        if (!oobCode) return;

        setState({ status: 'processing', error: '', linkExpired: false });

        applyActionCode(auth, oobCode)
            .then(() => {
                setState({ status: 'done', error: '', linkExpired: false });
                toast.success('Email verificado correctamente');
            })
            .catch((err) => {
                logger.error('Error verificando el email', err, { category: 'auth' });
                // La pantalla muestra el motivo: sin toast.
                setState({
                    status: 'error',
                    error: authErrorMessage(err, 'verifyEmail'),
                    linkExpired: isUnusableActionLinkError(err),
                });
            });
    }, [oobCode]);

    return state;
}
