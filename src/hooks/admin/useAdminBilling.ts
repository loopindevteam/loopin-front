'use client';

import { useQuery } from '@tanstack/react-query';
import { AdminBillingApi } from '@/api/endpoints/adminBilling';
import { adminQueryKeys } from '@/lib/react-query/adminQueryKeys';
import { toApiDomainError } from '@/types/api/domain-error';
import type {
    AdminBillingPagosQuery,
    AdminBillingSucursalesQuery,
    AdminBillingSuscripcionesQuery,
} from '@/types/domain/adminAnalytics';

const api = new AdminBillingApi();

export function useAdminBillingSucursales(filters: AdminBillingSucursalesQuery) {
    return useQuery({
        queryKey: adminQueryKeys.billing.sucursales(filters),
        queryFn: async () => {
            try {
                return await api.getSucursales(filters);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
    });
}

export function useAdminBillingSuscripciones(
    filters: AdminBillingSuscripcionesQuery
) {
    return useQuery({
        queryKey: adminQueryKeys.billing.suscripciones(filters),
        queryFn: async () => {
            try {
                return await api.getSuscripciones(filters);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
    });
}

export function useAdminBillingSuscripcionDetalle(susId: number) {
    return useQuery({
        queryKey: adminQueryKeys.billing.suscripcionDetalle(susId),
        queryFn: async () => {
            try {
                return await api.getSuscripcionDetalle(susId);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled: Number.isFinite(susId) && susId > 0,
    });
}

export function useAdminBillingSuscripcionPagos(
    susId: number,
    filters: AdminBillingPagosQuery = {}
) {
    return useQuery({
        queryKey: adminQueryKeys.billing.suscripcionPagos(susId, filters),
        queryFn: async () => {
            try {
                return await api.getSuscripcionPagos(susId, filters);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled: Number.isFinite(susId) && susId > 0,
    });
}
