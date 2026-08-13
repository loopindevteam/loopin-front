'use client';

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

interface AdminSidebarContextValue {
    isExpanded: boolean;
    setIsExpanded: (expanded: boolean) => void;
    toggleSidebar: () => void;
}

const AdminSidebarContext = createContext<AdminSidebarContextValue | null>(
    null
);

export function AdminSidebarProvider({ children }: { children: ReactNode }) {
    const [isExpanded, setIsExpanded] = useState(true);
    const toggleSidebar = useCallback(() => {
        setIsExpanded((prev) => !prev);
    }, []);

    const value = useMemo(
        () => ({ isExpanded, setIsExpanded, toggleSidebar }),
        [isExpanded, toggleSidebar]
    );

    return (
        <AdminSidebarContext.Provider value={value}>
            {children}
        </AdminSidebarContext.Provider>
    );
}

export function useAdminSidebar(): AdminSidebarContextValue {
    const context = useContext(AdminSidebarContext);
    if (!context) {
        throw new Error('useAdminSidebar must be used within AdminSidebarProvider');
    }
    return context;
}
