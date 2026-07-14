import type { PublicationRequest } from '@/types/domain/publication';
import {
    ADMIN_PUBLICATION_TYPE_COMMERCE,
    ADMIN_PUBLICATION_TYPE_PRODUCT,
} from './adminModerationCopy';

export type AdminModerationScope = 'comercios' | 'productos';

export function tipSolForScope(scope: AdminModerationScope): 1 | 2 {
    return scope === 'comercios'
        ? ADMIN_PUBLICATION_TYPE_COMMERCE
        : ADMIN_PUBLICATION_TYPE_PRODUCT;
}

/** Fallback client-side filter — prefer server query params when available. */
export function filterAdminRequests(input: {
    requests: readonly PublicationRequest[];
    scope: AdminModerationScope;
}): PublicationRequest[] {
    const tipSol = tipSolForScope(input.scope);
    return [...input.requests].filter((item) => item.id_tip_sol === tipSol);
}

export function adminRequestSubjectLabel(
    request: PublicationRequest,
    scope: AdminModerationScope
): string {
    if (scope === 'productos') {
        return (
            request.pro_nom?.trim() ||
            (request.pro_id ? `Producto #${request.pro_id}` : 'Producto')
        );
    }
    return request.suc_nom?.trim() || request.neg_nom?.trim() || 'Comercio';
}

export function adminRequestBusinessLabel(request: PublicationRequest): string {
    return request.neg_nom?.trim() || `Negocio #${request.neg_id}`;
}

export function adminRequestBranchLabel(request: PublicationRequest): string {
    return request.suc_nom?.trim() || `Sucursal #${request.suc_id}`;
}
