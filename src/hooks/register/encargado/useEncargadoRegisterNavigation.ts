"use client";

import { useRouter } from 'next/navigation';
import {
    clearEncargadoRegisterIntent,
    ENCARGADO_REGISTER_FLOW_QUERY,
    setEncargadoRegisterIntent,
} from '@/lib/auth/registerIntent';

export function useEncargadoRegisterNavigation() {
    const router = useRouter();

    const goToStep1 = () => {
        setEncargadoRegisterIntent();
        router.push('/register/encargado/step1');
    };

    const goToStep2 = () => {
        setEncargadoRegisterIntent();
        router.push('/register/encargado/step2');
    };

    const goToStep3 = () => {
        setEncargadoRegisterIntent();
        router.push('/register/encargado/step3');
    };

    const goToLogin = (options?: { registerFlow?: boolean }) => {
        if (options?.registerFlow) {
            setEncargadoRegisterIntent();
            router.push(`/login?flow=${ENCARGADO_REGISTER_FLOW_QUERY}`);
            return;
        }

        clearEncargadoRegisterIntent();
        router.push('/login');
    };

    const goToHome = () => {
        router.push('/');
    };

    const goToDashboard = () => {
        clearEncargadoRegisterIntent();
        router.push('/res/dashboard');
    };

    const finishAndGoToDashboard = () => {
        clearEncargadoRegisterIntent();
        router.push('/res/dashboard');
    };

    return {
        goToStep1,
        goToStep2,
        goToStep3,
        goToLogin,
        goToHome,
        goToDashboard,
        finishAndGoToDashboard,
    };
}
