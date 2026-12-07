'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { AdminDashboardApi } from '@/api/endpoints/adminDashboard';
import {
    adminFiltersToSearchParams,
    parseAdminFiltersFromSearchParams,
    toAdminScopeQuery,
    type AdminAnalyticsUrlFilters,
} from '@/lib/business/adminAnalytics';
import { adminQueryKeys } from '@/lib/react-query/adminQueryKeys';
import { toApiDomainError } from '@/types/api/domain-error';
import { getAdminDateRangeError } from '@/lib/business/adminAnalytics/adminDateRange';

const dashboardApi = new AdminDashboardApi();

export function useAdminAnalyticsFilters() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const filters = useMemo(
        () => parseAdminFiltersFromSearchParams(searchParams),
        [searchParams]
    );

    const scopeQuery = useMemo(() => toAdminScopeQuery(filters), [filters]);
    // El back rechaza el rango con este mismo criterio: mientras sea inválido,
    // el aviso va junto a las fechas y las secciones no piden datos.
    const dateError = useMemo(
        () => getAdminDateRangeError(filters.fecha_desde, filters.fecha_hasta),
        [filters.fecha_desde, filters.fecha_hasta]
    );

    const filtrosQuery = useQuery({
        queryKey: adminQueryKeys.dashboard.filtros({
            neg_id: filters.neg_id,
            incluir_inactivos: true,
        }),
        queryFn: async () => {
            try {
                return await dashboardApi.getFiltros({
                    neg_id: filters.neg_id,
                    incluir_inactivos: true,
                    limit: 100,
                });
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        staleTime: 60_000,
    });

    const replaceFilters = useCallback(
        (patch: Partial<AdminAnalyticsUrlFilters>) => {
            const nextFilters: AdminAnalyticsUrlFilters = {
                ...filters,
                ...patch,
            };

            if (patch.neg_id === undefined && 'neg_id' in patch) {
                nextFilters.neg_id = undefined;
                nextFilters.suc_id = undefined;
            } else if (patch.neg_id != null && patch.neg_id !== filters.neg_id) {
                nextFilters.suc_id = undefined;
            }

            if (nextFilters.suc_id != null && nextFilters.neg_id == null) {
                nextFilters.suc_id = undefined;
            }

            const next = adminFiltersToSearchParams(nextFilters, searchParams);
            const qs = next.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
        },
        [filters, pathname, router, searchParams]
    );

    const clearFilters = useCallback(() => {
        const next = new URLSearchParams(searchParams.toString());
        for (const key of ['fecha_desde', 'fecha_hasta', 'neg_id', 'suc_id']) {
            next.delete(key);
        }
        const qs = next.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, [pathname, router, searchParams]);

    const setSectionParams = useCallback(
        (patch: Record<string, string | number | null | undefined>) => {
            const next = new URLSearchParams(searchParams.toString());
            for (const [key, value] of Object.entries(patch)) {
                if (value == null || value === '') next.delete(key);
                else next.set(key, String(value));
            }
            const qs = next.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
        },
        [pathname, router, searchParams]
    );

    const setSectionParam = useCallback(
        (key: string, value: string | number | null | undefined) => {
            setSectionParams({ [key]: value });
        },
        [setSectionParams]
    );

    const negocios = filtrosQuery.data?.data.negocios ?? [];
    const sucursales = filtrosQuery.data?.data.sucursales ?? [];
    const planes = filtrosQuery.data?.data.planes ?? [];

    return {
        filters,
        scopeQuery,
        dateError,
        replaceFilters,
        clearFilters,
        setSectionParam,
        setSectionParams,
        searchParams,
        negocios,
        sucursales,
        planes,
        estadosSuscripcion: filtrosQuery.data?.data.estados_suscripcion ?? [],
        estadosBilling: filtrosQuery.data?.data.estados_billing ?? [],
        estadosPago: filtrosQuery.data?.data.estados_pago ?? [],
        roles: filtrosQuery.data?.data.roles ?? [],
        isLoadingFiltros: filtrosQuery.isLoading,
        filtrosError: filtrosQuery.error,
    };
}
