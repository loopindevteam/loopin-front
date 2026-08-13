"use client";

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
    ENCARGADO_REGISTER_STEP3,
    getEncargadoSetupStatus,
} from '@/lib/auth/encargadoSetup';
import { resolveEncargadoDestination } from '@/lib/auth/resolveAuthDestination';

interface UseEncargadoRegisterResumeOptions {
    enabled: boolean;
    token: string | null;
    /** Refresca sesión y redirige al home/dashboard cuando el setup ya está completo. */
    onSetupComplete?: () => void | Promise<void>;
}

/** Redirige según progreso real del encargado; evita loops entre step2 y step3. */
export function useEncargadoRegisterResume({
    enabled,
    token,
    onSetupComplete,
}: UseEncargadoRegisterResumeOptions) {
    const router = useRouter();
    const pathname = usePathname();
    const [isChecking, setIsChecking] = useState(enabled);
    const onSetupCompleteRef = useRef(onSetupComplete);

    useEffect(() => {
        onSetupCompleteRef.current = onSetupComplete;
    }, [onSetupComplete]);

    useEffect(() => {
        if (!enabled || !token) {
            setIsChecking(false);
            return;
        }

        let cancelled = false;
        setIsChecking(true);

        void getEncargadoSetupStatus(token).then(async (status) => {
            if (cancelled) return;

            if (status === 'complete') {
                const handler = onSetupCompleteRef.current;
                if (handler) {
                    await handler();
                } else {
                    router.replace('/res/dashboard');
                }
                setIsChecking(false);
                return;
            }

            if (status === 'manager_only' && pathname !== ENCARGADO_REGISTER_STEP3) {
                router.replace(resolveEncargadoDestination('manager_only'));
            }

            setIsChecking(false);
        });

        return () => {
            cancelled = true;
        };
    }, [enabled, pathname, router, token]);

    return { isChecking };
}
