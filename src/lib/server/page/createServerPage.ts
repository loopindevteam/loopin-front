import { redirect } from 'next/navigation';
import type { AuthRole } from '@/types/auth';
import type { ServerSession } from '@/lib/server/auth/session-cookie';
import { requireAuth, requireRole, requireEncargadoPanelReady } from '@/lib/server/auth/requireAuth';
import {
    clearEncargadoSetupStatusCache,
    ENCARGADO_REGISTER_STEP3,
    isEncargadoDashboardNotReadyError,
} from '@/lib/auth/encargadoSetup';
import {
    parseListSearchParams,
    type ListSearchDefaults,
    type ListSearchParams,
    type SearchParamsInput,
} from './parseListSearchParams';

export interface ServerPageContext {
    session: ServerSession | null;
    listParams: ListSearchParams;
}

export interface CreateServerPageOptions<T> {
    /** Si se define, exige rol y redirect automático */
    requiredRole?: AuthRole;
    searchParams?: SearchParamsInput;
    listDefaults?: ListSearchDefaults;
    /** Si true, no redirect sin sesión (datos públicos) */
    public?: boolean;
    loader: (ctx: ServerPageContext) => Promise<T>;
}

export interface CreateServerPageResult<T> {
    session: ServerSession | null;
    listParams: ListSearchParams;
    data: T;
}

/**
 * Patrón reutilizable para páginas RSC con auth opcional + searchParams de lista.
 */
export async function createServerPage<T>(
    options: CreateServerPageOptions<T>
): Promise<CreateServerPageResult<T>> {
    const listParams = await parseListSearchParams(
        options.searchParams,
        options.listDefaults
    );

    let session: ServerSession | null = null;

    if (options.requiredRole) {
        session =
            options.requiredRole === 'encargado'
                ? await requireEncargadoPanelReady()
                : await requireRole(options.requiredRole);
    } else if (!options.public) {
        session = await requireAuth();
    } else {
        const { getServerSession } = await import('@/lib/server/auth/getServerSession');
        session = await getServerSession();
    }

    let data: T;
    try {
        data = await options.loader({ session, listParams });
    } catch (error) {
        if (session?.role === 'encargado' && isEncargadoDashboardNotReadyError(error)) {
            clearEncargadoSetupStatusCache();
            redirect(ENCARGADO_REGISTER_STEP3);
        }
        throw error;
    }

    return { session, listParams, data };
}

export type { ListSearchParams, SearchParamsInput };
