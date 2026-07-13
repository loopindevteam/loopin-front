"use client";
import React, { createContext, useCallback, use, useMemo, useState, ReactNode } from 'react';

export type Step1Data = {
    email: string;
    password: string;
    confirmPassword: string;
    firebaseUID?: string;
};

export type Step2Data = {
    nombre: string;
    apellido: string;
    dni: string;
    celular: string;
    provincia: number;
    localidad: number;
    fechaNacimiento: string;
};
export type RegisterData = Partial<Step1Data & Step2Data>;

interface RegisterContextType {
    data: RegisterData;
    updateStep1Data: (data: Partial<Step1Data>) => void;
    updateStep2Data: (data: Step2Data) => void;
    clearData: () => void;
    isStep1Complete: boolean;
    isStep2Complete: boolean;
}

const RegisterContext = createContext<RegisterContextType | undefined>(undefined);

export function RegisterProvider({ children }: { children: ReactNode }) {
    const [data, setData] = useState<RegisterData>({});

    const updateStep1Data = useCallback((step1Data: Partial<Step1Data>) => {
        setData(prev => ({ ...prev, ...step1Data }));
    }, []);

    const updateStep2Data = useCallback((step2Data: Step2Data) => {
        setData(prev => ({ ...prev, ...step2Data }));
    }, []);

    const clearData = useCallback(() => {
        setData({});
    }, []);

    const isStep1Complete = Boolean(
        data.email &&
        data.password &&
        data.firebaseUID
    );

    const isStep2Complete = Boolean(
        data.nombre &&
        data.apellido &&
        data.dni &&
        data.celular &&
        data.provincia &&
        data.localidad &&
        data.fechaNacimiento
    );

    const value = useMemo(
        () => ({
            data,
            updateStep1Data,
            updateStep2Data,
            clearData,
            isStep1Complete,
            isStep2Complete,
        }),
        [data, updateStep1Data, updateStep2Data, clearData, isStep1Complete, isStep2Complete]
    );

    return (
        <RegisterContext.Provider value={value}>
            {children}
        </RegisterContext.Provider>
    );
}

export function useRegister() {
    const context = use(RegisterContext);
    if (!context) {
        throw new Error('useRegister must be used within a RegisterProvider');
    }
    return context;
}