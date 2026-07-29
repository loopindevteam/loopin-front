import { ApiDomainError, toApiDomainError } from '@/types/api/domain-error';
import { isApiHttpError } from '@/types/api/api-error';
import { TERMINOS_COPY } from './terminosCopy';

function isTycCode(code: ApiDomainError['code']): boolean {
    return (
        code === 'TYC_ACCEPTANCE_REQUIRED' ||
        code === 'TYC_VERSION_OUTDATED' ||
        code === 'TYC_NOT_CONFIGURED'
    );
}

export function normalizeTycError(error: unknown): ApiDomainError | null {
    if (error instanceof ApiDomainError) {
        return isTycCode(error.code) ? error : null;
    }
    if (isApiHttpError(error)) {
        const domain = toApiDomainError(error);
        return isTycCode(domain.code) ? domain : null;
    }
    return null;
}

export function isTycMutationError(error: unknown): boolean {
    return normalizeTycError(error) != null;
}

export function resolveTycMutationMessage(error: unknown): string | null {
    const domain = normalizeTycError(error);
    if (!domain) return null;

    if (domain.code === 'TYC_VERSION_OUTDATED') {
        return TERMINOS_COPY.versionOutdated;
    }
    if (domain.code === 'TYC_NOT_CONFIGURED') {
        return TERMINOS_COPY.notConfigured;
    }
    return TERMINOS_COPY.acceptanceRequired;
}
