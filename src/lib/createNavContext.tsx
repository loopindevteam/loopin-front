'use client';

import { createContext, useContext, type ReactNode } from 'react';

/**
 * Factory para contextos "nav" (admin/encargado): Provider + hook con throw
 * si se usa fuera del Provider. AdminNavProvider y EncargadoNavProvider eran
 * el mismo código repetido salvo el hook de datos y el mensaje de error.
 */
export function createNavContext<T>(useNavHook: () => T, missingProviderMessage: string) {
    const Context = createContext<T | null>(null);

    function Provider({ children }: { children: ReactNode }) {
        const value = useNavHook();
        return <Context.Provider value={value}>{children}</Context.Provider>;
    }

    function useNavContext(): T {
        const context = useContext(Context);
        if (!context) {
            throw new Error(missingProviderMessage);
        }
        return context;
    }

    return { Provider, useNavContext };
}
