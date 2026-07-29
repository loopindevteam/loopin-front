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

export function useAdminDashboardResumen(filters: AdminScopeFilters) {
    return useQuery({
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

export function useAdminDashboardCompras(filters: AdminComprasQuery) {
    return useQuery({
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

export function useAdminDashboardCanjes(filters: AdminCanjesQuery) {
    return useQuery({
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

export function useAdminDashboardCrecimiento(filters: AdminCrecimientoQuery) {
    return useQuery({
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

export function useAdminDashboardOperaciones(filters: AdminOperacionesQuery) {
    return useQuery({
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
