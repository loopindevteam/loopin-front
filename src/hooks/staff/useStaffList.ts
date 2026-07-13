'use client';

import { useQuery } from '@tanstack/react-query';
import { StaffApi } from '@/api/endpoints/staff';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { STAFF_LIST_ENABLED } from '@/lib/business/staff/staffListConstants';
import { toApiDomainError } from '@/types/api/domain-error';

const staffApi = new StaffApi();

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
    });
}
