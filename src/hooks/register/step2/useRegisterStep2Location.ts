"use client";

import { useLocationForm } from "@/hooks/useLocationForm";

export interface UseRegisterStep2LocationReturn {
    provinciaOptions: Array<{ value: number; label: string }>;
    localidadOptions: Array<{ value: number; label: string }>;
    selectedProvincia: number | null;
    selectedLocalidad: number | null;
    setSelectedProvincia: (provinciaId: number | null) => void;
    setSelectedLocalidad: (localidadId: number | null) => void;
    isLoading: boolean;
}

export function useRegisterStep2Location(): UseRegisterStep2LocationReturn {
    const {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        isLoading,
    } = useLocationForm();

    return {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        isLoading,
    };
}
