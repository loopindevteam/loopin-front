"use client";

import React, { createContext, useCallback, use, useMemo, useState } from 'react';

interface UserSidebarContextType {
    isExpanded: boolean;
    setIsExpanded: (expanded: boolean) => void;
    toggleSidebar: () => void;
}

const UserSidebarContext = createContext<UserSidebarContextType | undefined>(undefined);

export const UserSidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isExpanded, setIsExpanded] = useState(true);

    const toggleSidebar = useCallback(() => {
        setIsExpanded((prev) => !prev);
    }, []);

    const value = useMemo(
        () => ({ isExpanded, setIsExpanded, toggleSidebar }),
        [isExpanded, toggleSidebar]
    );

    return (
        <UserSidebarContext.Provider value={value}>
            {children}
        </UserSidebarContext.Provider>
    );
};

export const useUserSidebar = () => {
    const context = use(UserSidebarContext);
    if (context === undefined) {
        throw new Error('useUserSidebar must be used within a UserSidebarProvider');
    }
    return context;
};
