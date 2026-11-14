"use client";
import { createContext, use, useRef, type ReactNode } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import {
    useAuthContextValue,
    useAuthFirebaseUser,
    useAuthLogin,
    useAuthLogout,
    useAuthOnboarding,
    useAuthSessionRefresh,
    useAuthSessionSync,
    type AuthContextType,
} from "@/hooks/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const store = useAuthStore();
    const processingUsersRef = useRef<Set<string>>(null!);
    if (processingUsersRef.current == null) {
        processingUsersRef.current = new Set<string>();
    }

    const processFirebaseUser = useAuthFirebaseUser({
        store,
        processingUsersRef,
    });

    const logout = useAuthLogout({ store, processingUsersRef });
    const { login, loginWithGoogle } = useAuthLogin({ store, processFirebaseUser });
    const { completeOnboarding, resendVerificationEmail } = useAuthOnboarding({
        store,
        processFirebaseUser,
        logout,
    });
    const { refreshAuthSessionAndRedirectHome } = useAuthSessionRefresh({
        store,
        processFirebaseUser,
    });

    useAuthSessionSync({ processingUsersRef, processFirebaseUser });

    const contextValue = useAuthContextValue({
        login,
        loginWithGoogle,
        logout,
        completeOnboarding,
        refreshAuthSessionAndRedirectHome,
        resendVerificationEmail,
    });

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = use(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
};
