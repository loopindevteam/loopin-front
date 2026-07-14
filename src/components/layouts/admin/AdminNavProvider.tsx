'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useAdminNav } from '@/hooks/admin/useAdminNav';

type AdminNavContextValue = ReturnType<typeof useAdminNav>;

const AdminNavContext = createContext<AdminNavContextValue | null>(null);

export function AdminNavProvider({ children }: { children: ReactNode }) {
    const value = useAdminNav();
    return (
        <AdminNavContext.Provider value={value}>{children}</AdminNavContext.Provider>
    );
}

export function useAdminNavContext(): AdminNavContextValue {
    const context = useContext(AdminNavContext);
    if (!context) {
        throw new Error('useAdminNavContext must be used within AdminNavProvider');
    }
    return context;
}
