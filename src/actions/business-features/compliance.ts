'use server';

import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { requireCapability } from '@/lib/server/auth/requireAuth';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import {
    adminComplianceJobResponseSchema,
    type AdminComplianceJobResponse,
} from '@/types/domain/adminAnalytics';
import {
    adminComplianceResponseSchema,
    complianceResponseSchema,
    type AdminComplianceResponse,
    type ComplianceResponse,
} from '@/types/domain/compliance';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

/** El estado de billing decide qué sucursales, productos y promociones son públicos. */
function revalidateBillingVisibility() {
    safeUpdateTags(
        CACHE_TAGS.businessCompliance,
        CACHE_TAGS.sucursales,
        CACHE_TAGS.productos,
        CACHE_TAGS.promociones,
        CACHE_TAGS.homeFeed
    );
}

export async function refreshComplianceAction(): Promise<ActionResult<ComplianceResponse>> {
    const session = await requireCapability('view_compliance', '/login');
    return toActionResult(async () => {
        const response = await validatedServerFetch(
            '/sucursal/compliance/refresh',
            complianceResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify({}),
            }
        );
        revalidateBillingVisibility();
        return response;
    });
}

export async function adminRefreshSucursalComplianceAction(
    negId: number,
    sucId: number
): Promise<ActionResult<AdminComplianceResponse>> {
    const session = await requireCapability('refresh_billing_status', '/login');
    return toActionResult(async () => {
        // Un timeout o un contrato roto pueden llegar después del commit: se revalida igual.
        try {
            return await validatedServerFetch(
                `/admin/billing/sucursales/${negId}/${sucId}/compliance/refresh`,
                adminComplianceResponseSchema,
                {
                    method: 'POST',
                    token: session.token,
                    body: JSON.stringify({}),
                }
            );
        } finally {
            revalidateBillingVisibility();
        }
    });
}

/** Inicia el recálculo de todas las sucursales activas en segundo plano. */
export async function adminStartComplianceRefreshAction(): Promise<
    ActionResult<AdminComplianceJobResponse>
> {
    const session = await requireCapability('refresh_billing_status', '/login');
    return toActionResult(() =>
        validatedServerFetch(
            '/admin/billing/sucursales/compliance/refresh',
            adminComplianceJobResponseSchema,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify({}),
            }
        )
    );
}

/** Revalida los listados públicos cuando termina el recálculo en segundo plano. */
export async function adminRevalidateBillingVisibilityAction(): Promise<ActionResult<null>> {
    await requireCapability('refresh_billing_status', '/login');
    return toActionResult(async () => {
        revalidateBillingVisibility();
        return null;
    });
}
