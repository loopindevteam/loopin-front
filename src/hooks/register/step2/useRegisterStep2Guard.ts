"use client";

import { redirect } from "next/navigation";
import { useState } from "react";
import { useRegister } from "@/context/RegisterContext";

export interface UseRegisterStep2GuardReturn {
    canRender: boolean;
    registrationSuccess: boolean;
    setRegistrationSuccess: (value: boolean) => void;
}

export function useRegisterStep2Guard(): UseRegisterStep2GuardReturn {
    const { isStep1Complete } = useRegister();
    const [registrationSuccess, setRegistrationSuccess] = useState(false);

    if (!isStep1Complete && !registrationSuccess) {
        redirect("/register/step1");
    }

    return {
        canRender: true,
        registrationSuccess,
        setRegistrationSuccess,
    };
}
