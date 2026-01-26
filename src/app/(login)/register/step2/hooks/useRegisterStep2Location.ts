"use client";

import { useLocationForm } from "@/hooks/useLocationForm";

export interface UseRegisterStep2LocationReturn {
    // Opciones para selects
    provinciaOptions: Array<{ value: number; label: string }>;
    localidadOptions: Array<{ value: number; label: string }>;
    
    // Estados seleccionados
    selectedProvincia: number | null;
    selectedLocalidad: number | null;
    
    // Funciones para cambiar selección
    setSelectedProvincia: (provinciaId: number | null) => void;
    setSelectedLocalidad: (localidadId: number | null) => void;
    
    // Estado de carga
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

