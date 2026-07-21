'use client';

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';

export type UnsavedEditGuardEntry = {
    id: string;
    blocked: boolean;
    requestLeave: (proceed: () => void) => void;
};

type UnsavedEditGuardContextValue = {
    register: (entry: UnsavedEditGuardEntry) => () => void;
    requestLeave: (proceed: () => void) => void;
    hasBlockedGuard: boolean;
};

const UnsavedEditGuardContext =
    createContext<UnsavedEditGuardContextValue | null>(null);

export function UnsavedEditGuardProvider({ children }: { children: ReactNode }) {
    const guardsRef = useRef(new Map<string, UnsavedEditGuardEntry>());
    const [version, setVersion] = useState(0);

    const register = useCallback((entry: UnsavedEditGuardEntry) => {
        guardsRef.current.set(entry.id, entry);
        setVersion((n) => n + 1);
        return () => {
            guardsRef.current.delete(entry.id);
            setVersion((n) => n + 1);
        };
    }, []);

    const requestLeave = useCallback((proceed: () => void) => {
        const blocked = [...guardsRef.current.values()].find((g) => g.blocked);
        if (!blocked) {
            proceed();
            return;
        }
        blocked.requestLeave(proceed);
    }, []);

    const hasBlockedGuard = useMemo(() => {
        void version;
        return [...guardsRef.current.values()].some((g) => g.blocked);
    }, [version]);

    const value = useMemo(
        () => ({ register, requestLeave, hasBlockedGuard }),
        [register, requestLeave, hasBlockedGuard]
    );

    return (
        <UnsavedEditGuardContext.Provider value={value}>
            {children}
        </UnsavedEditGuardContext.Provider>
    );
}

export function useUnsavedEditLeave() {
    const ctx = useContext(UnsavedEditGuardContext);
    if (!ctx) {
        return {
            requestLeave: (proceed: () => void) => proceed(),
            hasBlockedGuard: false,
        };
    }
    return {
        requestLeave: ctx.requestLeave,
        hasBlockedGuard: ctx.hasBlockedGuard,
    };
}

export function useUnsavedEditRegistry() {
    const ctx = useContext(UnsavedEditGuardContext);
    if (!ctx) {
        throw new Error(
            'useUnsavedEditRegistry must be used within UnsavedEditGuardProvider'
        );
    }
    return ctx;
}
