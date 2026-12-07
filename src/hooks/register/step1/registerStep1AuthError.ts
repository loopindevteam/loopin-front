import { firebaseAuthErrorCode, isBlockingFunctionError } from "@loopin/auth-core";
import { authErrorMessage } from "@/lib/auth/authErrorMessage";

export function normalizeRegisterEmail(email: string) {
    return email.trim().toLowerCase();
}

export type RegisterStep1AuthOutcome =
    | { kind: "already-in-use"; message: string }
    | { kind: "blocking-function" }
    | { kind: "mapped-error"; message: string };

export function classifyRegisterStep1AuthError(error: unknown): RegisterStep1AuthOutcome {
    if (firebaseAuthErrorCode(error) === "auth/email-already-in-use") {
        return { kind: "already-in-use", message: authErrorMessage(error, "createAccount") };
    }

    // beforeSignIn bloquea el login del usuario recién creado (email sin verificar).
    if (isBlockingFunctionError(error)) {
        return { kind: "blocking-function" };
    }

    return { kind: "mapped-error", message: authErrorMessage(error, "createAccount") };
}
