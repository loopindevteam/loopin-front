import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import {
    requireAnyRole,
    requireCapability,
    requireRole,
} from '@/lib/server/auth/requireAuth';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';
import { businessContextResponseSchema } from '@/types/domain/business';
import {
    billingPlansResponseSchema,
    subscriptionResponseSchema,
} from '@/types/domain/billing';
import { complianceResponseSchema } from '@/types/domain/compliance';
import { publicationRequestsResponseSchema } from '@/types/domain/publication';
import { businessUserProfileResponseSchema } from '@/types/domain/staff';

export async function getBusinessContextServer() {
    const session = await requireAnyRole(['encargado', 'operativo']);
    return validatedServerFetch(
        '/encargado_sucursal',
        businessContextResponseSchema,
        {
            token: session.token,
            tags: [CACHE_TAGS.businessContext],
            revalidate: 300,
        }
    );
}

export async function getBillingPlansServer() {
    const session = await requireAnyRole(['encargado', 'operativo', 'admin']);
    return validatedServerFetch(
        '/mercadopago/planes',
        billingPlansResponseSchema,
        {
            token: session.token,
            tags: [CACHE_TAGS.billingPlans],
            revalidate: REVALIDATE_CATALOG,
        }
    );
}

export async function getCurrentSubscriptionServer() {
    const session = await requireCapability('manage_billing', '/res/dashboard');
    return validatedServerFetch(
        '/mercadopago/suscripciones/actual',
        subscriptionResponseSchema,
        {
            token: session.token,
            tags: [CACHE_TAGS.billingSubscription],
            revalidate: 30,
        }
    );
}

export async function getComplianceServer() {
    const session = await requireCapability('view_compliance');
    return validatedServerFetch(
        '/sucursal/compliance',
        complianceResponseSchema,
        {
            method: 'POST',
            token: session.token,
            body: JSON.stringify({}),
            tags: [CACHE_TAGS.businessCompliance],
            revalidate: 60,
        }
    );
}

export async function getPublicationRequestsServer(query?: {
    id_tip_sol?: 1 | 2;
    id_est_sol?: 9 | 10 | 11 | 12;
    limite?: number;
}) {
    const session = await requireAnyRole(['encargado', 'admin']);
    const params = new URLSearchParams();
    if (query?.id_tip_sol != null) params.set('id_tip_sol', String(query.id_tip_sol));
    if (query?.id_est_sol != null) params.set('id_est_sol', String(query.id_est_sol));
    params.set('limite', String(query?.limite ?? 20));
    const qs = params.toString();
    return validatedServerFetch(
        qs ? `/solicitud_publicacion?${qs}` : '/solicitud_publicacion',
        publicationRequestsResponseSchema,
        {
            token: session.token,
            tags: [CACHE_TAGS.publicationRequests],
            revalidate: 60,
        }
    );
}

export async function getBusinessUserProfileServer() {
    const session = await requireAnyRole(['encargado', 'operativo']);
    return validatedServerFetch(
        '/usuarios/ver_perfil',
        businessUserProfileResponseSchema,
        {
            token: session.token,
            tags: [CACHE_TAGS.staff],
            revalidate: 300,
        }
    );
}

export async function assertAdminSession() {
    return requireRole('admin');
}

