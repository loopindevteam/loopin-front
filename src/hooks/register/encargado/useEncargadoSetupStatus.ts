"use client";

import { useEffect, useState } from 'react';
import {
    getEncargadoSetupStatus,
    type EncargadoSetupStatus,
} from '@/lib/auth/encargadoSetup';

export function useEncargadoSetupStatus(enabled: boolean, token: string | null) {
    const [status, setStatus] = useState<EncargadoSetupStatus | null>(null);

    useEffect(() => {
        if (!enabled || !token) {
            setStatus(null);
            return;
        }

        let cancelled = false;
        void getEncargadoSetupStatus(token).then((nextStatus) => {
            if (!cancelled) setStatus(nextStatus);
        });

        return () => {
            cancelled = true;
        };
    }, [enabled, token]);

    return status;
}
