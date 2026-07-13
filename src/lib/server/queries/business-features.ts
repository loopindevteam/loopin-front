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

export async function getPublicationRequestsServer() {
    const session = await requireAnyRole(['encargado', 'admin']);
    return validatedServerFetch(
        '/solicitud_publicacion',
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

