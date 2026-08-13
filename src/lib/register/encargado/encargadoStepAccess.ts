export type EncargadoStepAccess = 'loading' | 'login' | 'ready';

export interface EncargadoStepAccessInput {
    hasLoadedFromStorage: boolean;
    authLoading: boolean;
    token: string | null;
    emailNotVerified: boolean;
}

export function getEncargadoStepAccess(
    input: EncargadoStepAccessInput
): EncargadoStepAccess {
    if (!input.hasLoadedFromStorage || input.authLoading) {
        return 'loading';
    }

    if (!input.token || input.emailNotVerified) {
        return 'login';
    }

    return 'ready';
}
