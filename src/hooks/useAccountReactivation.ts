import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "@/auth/firebase";
import { useAuth } from "@/hooks/useAuth";

/**
 * Hook para el modal de reactivación de cuenta cliente dada de baja.
 */
export function useAccountReactivation() {
    const { accountInactive, user, reactivateAccount } = useAuth();
    const [password, setPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const providers = user?.providerData.map((p) => p.providerId) ?? [];
    const canReactivateWithPassword = providers.includes("password");
    const canReactivateWithGoogle = providers.includes("google.com");

    const handleReactivateWithPassword = async () => {
        setIsSubmitting(true);
        try {
            await reactivateAccount({ password, method: "password" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReactivateWithGoogle = async () => {
        setIsSubmitting(true);
        try {
            await reactivateAccount({ method: "google" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCloseAndClean = async () => {
        await signOut(auth);
        window.location.reload();
    };

    return {
        accountInactive,
        password,
        setPassword,
        isSubmitting,
        canReactivateWithPassword,
        canReactivateWithGoogle,
        handleReactivateWithPassword,
        handleReactivateWithGoogle,
        handleCloseAndClean,
    };
}
