"use client";

import { useSucursalEncargado } from '@/hooks/useSucursaEncargado';
import { useSucEncargadoStore } from '@/stores/useSucEncargado';
import React, { createContext, useContext, useEffect, useState } from 'react';

interface SidebarContextType {
    isExpanded: boolean;
    setIsExpanded: (expanded: boolean) => void;
    toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const { sucursal } = useSucursalEncargado();
    const { setSucEncargado } = useSucEncargadoStore();

    const toggleSidebar = () => {
        setIsExpanded(!isExpanded);
    };

    useEffect(() => { 
        if (sucursal) {
            setSucEncargado(sucursal);
        }
    }, [sucursal]);

    return (
        <SidebarContext.Provider value={{ isExpanded, setIsExpanded, toggleSidebar }}>
            {children}
        </SidebarContext.Provider>
    );
};

export const useSidebar = () => {
    const context = useContext(SidebarContext);
    if (context === undefined) {
        throw new Error('useSidebar must be used within a SidebarProvider');
    }
    return context;
};