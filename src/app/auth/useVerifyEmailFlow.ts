'use client';

import { useEffect, useState } from 'react';
import { applyActionCode } from 'firebase/auth';
import toast from 'react-hot-toast';
import { auth } from '@/auth/firebase';
import { logger } from '@/utils/logger';
import type { AuthFlowStatus } from './authFlowTypes';

interface VerifyEmailFlowState {
    status: AuthFlowStatus;
    error: string;
}

const INITIAL_STATE: VerifyEmailFlowState = { status: 'idle', error: '' };

export function useVerifyEmailFlow(oobCode: string | null): VerifyEmailFlowState {
    const [state, setState] = useState<VerifyEmailFlowState>(INITIAL_STATE);

    useEffect(() => {
        if (!oobCode) return;

        setState({ status: 'processing', error: '' });

        applyActionCode(auth, oobCode)
            .then(() => {
                setState({ status: 'done', error: '' });
                toast.success('Email verificado correctamente');
            })
            .catch((err) => {
                logger.error('Error verifying email:', err);
                setState({
                    status: 'error',
                    error: 'No se pudo verificar el correo. El enlace puede haber expirado.',
                });
                toast.error('Error al verificar el email');
            });
    }, [oobCode]);

    return state;
}
