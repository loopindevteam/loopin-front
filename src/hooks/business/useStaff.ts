'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { StaffApi } from '@/api/endpoints/staff';
import { createBusinessUserAction } from '@/actions/business-features/staff';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { STALE_DEFAULT } from '@/lib/react-query/queryConfig';
import { toApiDomainError } from '@/types/api/domain-error';
import { unwrapActionResult } from '@/types/api/action-result';
import type { CreateBusinessUserRequest } from '@/types/domain/staff';

const staffApi = new StaffApi();

export function useBusinessUserProfile(enabled = true) {
    return useQuery({
        queryKey: businessQueryKeys.staff.profile(),
        queryFn: async () => {
            try {
                return await staffApi.getProfile();
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled,
        staleTime: STALE_DEFAULT,
    });
}

export function useCreateBusinessUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (request: CreateBusinessUserRequest) => unwrapActionResult(
            await createBusinessUserAction(request)
        ),
        retry: false,
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: businessQueryKeys.staff.root(),
                }),
                queryClient.invalidateQueries({
                    queryKey: businessQueryKeys.business.compliance(),
                }),
            ]);
        },
    });
}
