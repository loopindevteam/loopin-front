'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { StaffApi } from '@/api/endpoints/staff';
import {
    createBusinessUserAction,
    updateBusinessUserStatusAction,
} from '@/actions/business-features/staff';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { STALE_DEFAULT } from '@/lib/react-query/queryConfig';
import { STAFF_LIST_ENABLED } from '@/lib/business/staff/staffListConstants';
import { toApiDomainError } from '@/types/api/domain-error';
import { unwrapActionResult } from '@/types/api/action-result';
import type {
    CreateBusinessUserRequest,
    UpdateBusinessUserStatusRequest,
} from '@/types/domain/staff';

const staffApi = new StaffApi();

async function invalidateStaff(queryClient: ReturnType<typeof useQueryClient>) {
    await Promise.all([
        queryClient.invalidateQueries({
            queryKey: businessQueryKeys.staff.root(),
        }),
        queryClient.invalidateQueries({
            queryKey: businessQueryKeys.business.compliance(),
        }),
    ]);
}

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
            await invalidateStaff(queryClient);
        },
    });
}

export function useStaffList(enabled = STAFF_LIST_ENABLED) {
    return useQuery({
        queryKey: businessQueryKeys.staff.list(),
        queryFn: async () => {
            try {
                return await staffApi.listStaff();
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled,
        staleTime: STALE_DEFAULT,
    });
}

export function useUpdateBusinessUserStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: {
            usuId: string;
            request: UpdateBusinessUserStatusRequest;
        }) =>
            unwrapActionResult(
                await updateBusinessUserStatusAction(input.usuId, input.request)
            ),
        retry: false,
        onSuccess: async () => {
            await invalidateStaff(queryClient);
        },
    });
}
