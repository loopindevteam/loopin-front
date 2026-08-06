"use client";

import { useSucursalEncargado } from '@/hooks/useSucursaEncargado';
import { useSucEncargadoStore } from '@/stores/useSucEncargado';
import React, { createContext, useCallback, use, useEffect, useMemo, useState } from 'react';

interface SidebarContextType {
    isExpanded: boolean;
    setIsExpanded: (expanded: boolean) => void;
    toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const { sucursal } = useSucursalEncargado();
    const setSucEncargado = useSucEncargadoStore((s) => s.setSucEncargado);

    const toggleSidebar = useCallback(() => {
        setIsExpanded((prev) => !prev);
    }, []);

    useEffect(() => { 
        if (sucursal) {
            setSucEncargado(sucursal);
        }
    }, [sucursal, setSucEncargado]);

    const value = useMemo(
        () => ({ isExpanded, setIsExpanded, toggleSidebar }),
        [isExpanded, toggleSidebar]
    );

    return (
        <SidebarContext.Provider value={value}>
            {children}
        </SidebarContext.Provider>
    );
};

export const useSidebar = () => {
    const context = use(SidebarContext);
    if (context === undefined) {
        throw new Error('useSidebar must be used within a SidebarProvider');
    }
    return context;
};