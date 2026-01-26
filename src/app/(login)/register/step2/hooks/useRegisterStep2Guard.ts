"use client";

import { useEffect, useState } from "react";
import { useRegister } from "@/context/RegisterContext";
import { useRegisterNavigation } from "@/hooks/useRegisterNavigation";

export interface UseRegisterStep2GuardReturn {
    canRender: boolean;
    registrationSuccess: boolean;
    setRegistrationSuccess: (value: boolean) => void;
}

export function useRegisterStep2Guard(): UseRegisterStep2GuardReturn {
    const { isStep1Complete } = useRegister();
    const { goToStep1 } = useRegisterNavigation();
    const [registrationSuccess, setRegistrationSuccess] = useState(false);

    useEffect(() => {
        if (!isStep1Complete && !registrationSuccess) {
            goToStep1();
        }
    }, [isStep1Complete, goToStep1, registrationSuccess]);

    const canRender = isStep1Complete || registrationSuccess;

    return {
        canRender,
        registrationSuccess,
        setRegistrationSuccess,
    };
}

