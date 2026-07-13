"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getLoginRedirectTarget } from "@/lib/client/authRedirectTarget";
import { sanitizeAuthReturnPath } from "@/lib/client/authReturnPath";
import { isJwtExpired } from "@/lib/server/auth/jwt";

/**
 * Solo redirige usuarios ya registrados en backend. No auto-redirige needsOnboarding.
 */
export function useLoginRedirect() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const {
        isLoading: authLoading,
        isAuthenticated,
        emailNotVerified,
        userRole,
        hasLoadedFromStorage,
        encargadoSetup,
        token,
        isLogginIn,
        isLoggingInWithGoogle,
    } = useAuth();

    useEffect(() => {
        if (!hasLoadedFromStorage || authLoading || emailNotVerified) {
            return;
        }

        if (isLogginIn || isLoggingInWithGoogle) {
            return;
        }

        if (!token || isJwtExpired(token)) {
            return;
        }

        const returnPath = sanitizeAuthReturnPath(searchParams.get("from"));

        const target = getLoginRedirectTarget({
            hasLoadedFromStorage,
            authLoading,
            emailNotVerified,
            isAuthenticated,
            userRole,
            encargadoSetup,
            token,
            returnPath,
        });

        if (target) {
            router.replace(target);
        }
    }, [
        authLoading,
        emailNotVerified,
        encargadoSetup,
        hasLoadedFromStorage,
        isAuthenticated,
        isLogginIn,
        isLoggingInWithGoogle,
        router,
        searchParams,
        token,
        userRole,
    ]);
}
