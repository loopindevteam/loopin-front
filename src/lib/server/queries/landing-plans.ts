import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';
import { sortPlans } from '@/lib/business/plan';
import { LANDING_PLANS_FALLBACK } from '@/lib/landing/plansFallback';
import {
    billingPlansResponseSchema,
    type BillingPlan,
} from '@/types/domain/billing';
import { logger } from '@/utils/logger';

/**
 * Planes públicos para landing (sin auth).
 * El endpoint GET /mercadopago/planes es público y rate-limited.
 */
export async function getPublicBillingPlansServer(): Promise<BillingPlan[]> {
    const data = await validatedServerFetch(
        '/mercadopago/planes',
        billingPlansResponseSchema,
        {
            // Fuerza request sin Bearer aunque haya sesión en cookies.
            token: '',
            tags: [CACHE_TAGS.billingPlans],
            revalidate: REVALIDATE_CATALOG,
        }
    );
    return sortPlans(data.planes ?? []);
}

/** Siempre resuelve a una lista no vacía (API o fallback de marketing). */
export async function getLandingPlans(): Promise<BillingPlan[]> {
    try {
        const planes = await getPublicBillingPlansServer();
        if (planes.length === 0) {
            return LANDING_PLANS_FALLBACK;
        }
        return planes;
    } catch (error) {
        logger.warn(
            'Landing plans fetch failed; using fallback',
            error instanceof Error ? error.message : String(error),
            { category: 'api' }
        );
        return LANDING_PLANS_FALLBACK;
    }
}
