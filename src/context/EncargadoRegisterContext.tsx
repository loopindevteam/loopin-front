"use client";

import React, {
    createContext,
    use,
    useCallback,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import type { BusinessGenerationRequest } from '@/types/domain/business';
import type { ManagerRegistrationRequest } from '@/types/domain/business';

export interface EncargadoRegisterDraft {
    manager?: ManagerRegistrationRequest;
    encargadoProfile?: { es_nom: string; es_ape: string };
    business?: BusinessGenerationRequest;
    managerRegistered: boolean;
}

interface EncargadoRegisterContextValue {
    draft: EncargadoRegisterDraft;
    setManagerDraft: (data: ManagerRegistrationRequest) => void;
    setEncargadoProfile: (profile: { es_nom: string; es_ape: string }) => void;
    setBusinessDraft: (data: BusinessGenerationRequest) => void;
    markManagerRegistered: () => void;
    resetDraft: () => void;
}

const defaultDraft: EncargadoRegisterDraft = {
    managerRegistered: false,
};

const EncargadoRegisterContext = createContext<EncargadoRegisterContextValue | undefined>(
    undefined
);

export function EncargadoRegisterProvider({ children }: { children: ReactNode }) {
    const [draft, setDraft] = useState<EncargadoRegisterDraft>(defaultDraft);

    const setManagerDraft = useCallback((data: ManagerRegistrationRequest) => {
        setDraft((prev) => ({ ...prev, manager: data }));
    }, []);

    const setEncargadoProfile = useCallback((profile: { es_nom: string; es_ape: string }) => {
        setDraft((prev) => ({ ...prev, encargadoProfile: profile }));
        if (typeof window !== 'undefined') {
            sessionStorage.setItem(
                'loopin_encargado_profile',
                JSON.stringify(profile)
            );
        }
    }, []);

    const setBusinessDraft = useCallback((data: BusinessGenerationRequest) => {
        setDraft((prev) => ({ ...prev, business: data }));
    }, []);

    const markManagerRegistered = useCallback(() => {
        setDraft((prev) => ({ ...prev, managerRegistered: true }));
    }, []);

    const resetDraft = useCallback(() => {
        setDraft(defaultDraft);
        if (typeof window !== 'undefined') {
            sessionStorage.removeItem('loopin_encargado_profile');
        }
    }, []);

    const value = useMemo(
        () => ({
            draft,
            setManagerDraft,
            setEncargadoProfile,
            setBusinessDraft,
            markManagerRegistered,
            resetDraft,
        }),
        [draft, setManagerDraft, setEncargadoProfile, setBusinessDraft, markManagerRegistered, resetDraft]
    );

    return (
        <EncargadoRegisterContext.Provider value={value}>
            {children}
        </EncargadoRegisterContext.Provider>
    );
}

export function useEncargadoRegisterDraft() {
    const context = use(EncargadoRegisterContext);
    if (!context) {
        throw new Error(
            'useEncargadoRegisterDraft must be used within EncargadoRegisterProvider'
        );
    }
    return context;
}
