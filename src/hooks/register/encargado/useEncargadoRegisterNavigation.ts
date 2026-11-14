"use client";

import { useRouter } from 'next/navigation';
import {
    clearEncargadoRegisterIntent,
    ENCARGADO_REGISTER_LOGIN_PATH,
    setEncargadoRegisterIntent,
} from '@/lib/auth/registerIntent';
import {
    ENCARGADO_REGISTER_STEP2,
    ENCARGADO_REGISTER_STEP3,
} from '@/lib/auth/encargadoSetup';

export function useEncargadoRegisterNavigation() {
    const router = useRouter();

    const goToStep1 = () => {
        setEncargadoRegisterIntent();
        router.push('/register/encargado/step1');
    };

    const goToStep2 = () => {
        setEncargadoRegisterIntent();
        router.push(ENCARGADO_REGISTER_STEP2);
    };

    const goToStep3 = () => {
        setEncargadoRegisterIntent();
        router.push(ENCARGADO_REGISTER_STEP3);
    };

    const goToLogin = (options?: { registerFlow?: boolean }) => {
        if (options?.registerFlow) {
            setEncargadoRegisterIntent();
            router.push(ENCARGADO_REGISTER_LOGIN_PATH);
            return;
        }

        clearEncargadoRegisterIntent();
        router.push('/login');
    };

    const goToHome = () => {
        router.push('/');
    };

    /** Salida del registro de negocio (p. ej. tras "Continuar como negocio" por error). */
    const goToClienteOnboarding = () => {
        // Sin la marca, el guard de /onboarding no lo devuelve al step 2.
        clearEncargadoRegisterIntent();
        router.push('/onboarding');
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
        goToClienteOnboarding,
        goToDashboard,
        finishAndGoToDashboard,
    };
}
