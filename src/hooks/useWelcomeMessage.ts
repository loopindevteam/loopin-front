"use client";
import { useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { showWelcomeToast } from "@/lib/client/welcomeToast";

interface WelcomeOptions {
    delay?: number;
    duration?: number;
    customMessage?: string;
    showIcon?: boolean;
}

export const useWelcomeMessage = (options: WelcomeOptions = {}) => {
    const { userProfile, isAuthenticated, userRole } = useAuth();
    const hasShownRef = useRef(false);

    useEffect(() => {
        if (
            !isAuthenticated ||
            hasShownRef.current ||
            sessionStorage.getItem("recentLogin") !== "true"
        ) {
            return;
        }

        hasShownRef.current = true;
        sessionStorage.removeItem("recentLogin");
        showWelcomeToast(userProfile, userRole, options);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated]);
};
