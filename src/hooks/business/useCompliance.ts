'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ComplianceApi } from '@/api/endpoints/compliance';
import { refreshComplianceAction } from '@/actions/business-features/compliance';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { toApiDomainError } from '@/types/api/domain-error';
import { unwrapActionResult } from '@/types/api/action-result';

const complianceApi = new ComplianceApi();
const COMPLIANCE_STALE_TIME = 60_000;

export function useCompliance(enabled = true) {
    return useQuery({
        queryKey: businessQueryKeys.business.compliance(),
        queryFn: async () => {
            try {
                return await complianceApi.getCompliance();
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled,
        staleTime: COMPLIANCE_STALE_TIME,
    });
}

export function useRefreshCompliance() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => unwrapActionResult(
            await refreshComplianceAction()
        ),
        retry: false,
        onSuccess: (response) => {
            queryClient.setQueryData(
                businessQueryKeys.business.compliance(),
                response
            );
        },
    });
}
