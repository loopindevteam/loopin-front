import { asFirebaseAuthError, type FirebaseAuthErrorLike } from "@/types/api-error";

export function normalizeRegisterEmail(email: string) {
    return email.trim().toLowerCase();
}

function authErrorHaystack(error: unknown, authError: FirebaseAuthErrorLike) {
    const customData =
        error && typeof error === "object" && "customData" in error
            ? JSON.stringify((error as { customData?: unknown }).customData)
            : "";
    return [authError.code, authError.message, customData].filter(Boolean).join(" ");
}

/** beforeSignIn bloquea el login del user recién creado (email aún no verificado). */
export function isBlockingFunctionAuthError(
    error: unknown,
    authError: FirebaseAuthErrorLike = asFirebaseAuthError(error)
) {
    const haystack = authErrorHaystack(error, authError);
    return (
        haystack.includes("BLOCKING_FUNCTION_ERROR_RESPONSE") ||
        haystack.includes("EMAIL_NOT_VERIFIED")
    );
}

export function mapCreateAccountError(code?: string) {
    switch (code) {
        case "auth/weak-password":
            return "La contraseña es muy débil (mínimo 6 caracteres)";
        case "auth/invalid-email":
            return "El formato del email no es válido";
        case "auth/network-request-failed":
            return "Error de conexión. Verifica tu internet";
        case "auth/operation-not-allowed":
            return "Método de registro no habilitado";
        case "auth/too-many-requests":
            return "Demasiados intentos. Intenta más tarde";
        case "auth/unauthorized-continue-uri":
            return "No se pudo enviar el email de verificación. El dominio no está autorizado.";
        case "auth/quota-exceeded":
            return "Se alcanzó el límite de emails. Intentá más tarde.";
        case "auth/internal-error":
            return "Error interno de Firebase. Intentá de nuevo.";
        default:
            return "Error inesperado al crear la cuenta";
    }
}

export type RegisterStep1AuthOutcome =
    | { kind: "already-in-use" }
    | { kind: "blocking-function" }
    | { kind: "mapped-error"; message: string };

export function classifyRegisterStep1AuthError(error: unknown): RegisterStep1AuthOutcome {
    const authError = asFirebaseAuthError(error);

    if (authError.code === "auth/email-already-in-use") {
        return { kind: "already-in-use" };
    }

    if (isBlockingFunctionAuthError(error, authError)) {
        return { kind: "blocking-function" };
    }

    return {
        kind: "mapped-error",
        message: mapCreateAccountError(authError.code),
    };
}
