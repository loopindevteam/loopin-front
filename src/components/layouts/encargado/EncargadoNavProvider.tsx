'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useEncargadoNav } from '@/hooks/encargado/useEncargadoNav';

type EncargadoNavContextValue = ReturnType<typeof useEncargadoNav>;

const EncargadoNavContext = createContext<EncargadoNavContextValue | null>(null);

export function EncargadoNavProvider({ children }: { children: ReactNode }) {
    const value = useEncargadoNav();
    return (
        <EncargadoNavContext.Provider value={value}>{children}</EncargadoNavContext.Provider>
    );
}

export function useEncargadoNavContext(): EncargadoNavContextValue {
    const context = useContext(EncargadoNavContext);
    if (!context) {
        throw new Error('useEncargadoNavContext must be used within EncargadoNavProvider');
    }
    return context;
}
