'use client';

import { useQuery } from '@tanstack/react-query';
import { AdminDashboardApi } from '@/api/endpoints/adminDashboard';
import { adminQueryKeys } from '@/lib/react-query/adminQueryKeys';
import { toApiDomainError } from '@/types/api/domain-error';
import type {
    AdminCanjesQuery,
    AdminComprasQuery,
    AdminCrecimientoQuery,
    AdminOperacionesQuery,
    AdminScopeFilters,
} from '@/types/domain/adminAnalytics';

const api = new AdminDashboardApi();

/** `enabled: false` mientras el filtro tenga un rango de fechas que el back rechaza. */
export type AdminQueryOptions = { enabled?: boolean };

export function useAdminDashboardResumen(filters: AdminScopeFilters, options: AdminQueryOptions = {}) {
    return useQuery({
        enabled: options.enabled ?? true,
        queryKey: adminQueryKeys.dashboard.resumen(filters),
        queryFn: async () => {
            try {
                return await api.getResumen(filters);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
    });
}

export function useAdminDashboardCompras(filters: AdminComprasQuery, options: AdminQueryOptions = {}) {
    return useQuery({
        enabled: options.enabled ?? true,
        queryKey: adminQueryKeys.dashboard.compras(filters),
        queryFn: async () => {
            try {
                return await api.getCompras(filters);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
    });
}

export function useAdminDashboardCanjes(filters: AdminCanjesQuery, options: AdminQueryOptions = {}) {
    return useQuery({
        enabled: options.enabled ?? true,
        queryKey: adminQueryKeys.dashboard.canjes(filters),
        queryFn: async () => {
            try {
                return await api.getCanjes(filters);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
    });
}

export function useAdminDashboardCrecimiento(filters: AdminCrecimientoQuery, options: AdminQueryOptions = {}) {
    return useQuery({
        enabled: options.enabled ?? true,
        queryKey: adminQueryKeys.dashboard.crecimiento(filters),
        queryFn: async () => {
            try {
                return await api.getCrecimiento(filters);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
    });
}

export function useAdminDashboardOperaciones(filters: AdminOperacionesQuery, options: AdminQueryOptions = {}) {
    return useQuery({
        enabled: options.enabled ?? true,
        queryKey: adminQueryKeys.dashboard.operaciones(filters),
        queryFn: async () => {
            try {
                return await api.getOperaciones(filters);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
    });
}
