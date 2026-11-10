import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/auth/firebase";
import {
    createUserWithEmailAndPassword,
    sendEmailVerification,
    signOut,
    User,
} from "firebase/auth";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { Step1Data } from "./useRegisterStep1Form";
import {
    classifyRegisterStep1AuthError,
    normalizeRegisterEmail,
} from "./registerStep1AuthError";

export type SubmitResult =
    | { type: 'success'; user: User; email: string }
    | { type: 'error'; message: string; redirectToLogin?: boolean }
    | { type: 'blocked'; user: User; email: string };

async function sendVerificationEmail(user: User, loginPath: string) {
    try {
        await sendEmailVerification(user, {
            url: `${window.location.origin}${loginPath}`,
            handleCodeInApp: false,
        });
        return true;
    } catch (error: unknown) {
        logger.error("Error enviando email de verificación", error, { category: "auth" });
        return false;
    }
}

async function finishCreatedAccount(
    user: User,
    email: string,
    toastId: string,
    type: "success" | "blocked",
    loginPath: string
): Promise<SubmitResult> {
    const sent = await sendVerificationEmail(user, loginPath);
    await signOut(auth).catch(() => undefined);

    toast.success(
        sent
            ? "Cuenta creada. Revisá tu email para verificar"
            : "Cuenta creada. Si no te llega el mail, reenviá la verificación.",
        { id: toastId, duration: 5000 }
    );

    return { type, user, email };
}

/**
 * `loginPath`: login al que vuelve el usuario (link del mail de verificación y
 * redirecciones). El registro de encargado pasa `/login?flow=encargado`: sin ese
 * parámetro, el login borra la marca de registro y lo trata como cliente.
 */
export function useRegisterStep1Submit({ loginPath = "/login" }: { loginPath?: string } = {}) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const submit = async (formData: Step1Data): Promise<SubmitResult> => {
        setIsLoading(true);
        const toastId = toast.loading("Creando cuenta...");
        const email = normalizeRegisterEmail(formData.email);

        try {
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                email,
                formData.password
            );

            return await finishCreatedAccount(
                userCredential.user,
                email,
                toastId,
                "success",
                loginPath
            );
        } catch (error: unknown) {
            logger.error("Error creando cuenta Firebase", error, {
                category: "auth",
            });

            const outcome = classifyRegisterStep1AuthError(error);

            if (outcome.kind === "already-in-use") {
                toast.error(
                    "Este email ya está registrado. Si es tuyo, inicia sesión o recupera tu contraseña.",
                    { id: toastId, duration: 5000 }
                );

                setTimeout(() => {
                    router.push(loginPath);
                }, 2000);

                return {
                    type: "error",
                    message: "Este email ya está registrado",
                    redirectToLogin: true,
                };
            }

            if (outcome.kind === "blocking-function") {
                const currentUser = auth.currentUser;
                if (currentUser) {
                    return await finishCreatedAccount(
                        currentUser,
                        email,
                        toastId,
                        "blocked",
                        loginPath
                    );
                }

                toast.success("Cuenta creada. Verificá tu email e iniciá sesión.", {
                    id: toastId,
                    duration: 5000,
                });

                setTimeout(() => {
                    router.push(loginPath);
                }, 2000);

                return {
                    type: "error",
                    message: "Cuenta creada. Verificá tu email e iniciá sesión.",
                    redirectToLogin: true,
                };
            }

            toast.error(outcome.message, { id: toastId, duration: 4000 });

            return {
                type: "error",
                message: outcome.message,
            };
        } finally {
            setIsLoading(false);
        }
    };

    return {
        submit,
        isLoading,
    };
}
