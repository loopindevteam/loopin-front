'use server';

import { updateTag } from 'next/cache';
import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { requireCapability } from '@/lib/server/auth/requireAuth';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import {
    complianceResponseSchema,
    type ComplianceResponse,
} from '@/types/domain/compliance';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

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
        updateTag(CACHE_TAGS.businessCompliance);
        updateTag(CACHE_TAGS.sucursales);
        return response;
    });
}
