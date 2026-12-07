'use client';

import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    adminRefreshSucursalComplianceAction,
    adminRevalidateBillingVisibilityAction,
    adminStartComplianceRefreshAction,
} from '@/actions/business-features/compliance';
import { AdminBillingApi } from '@/api/endpoints/adminBilling';
import { complianceJobFinishedWithin } from '@/lib/business/adminBilling/complianceRefresh';
import { adminQueryKeys } from '@/lib/react-query/adminQueryKeys';
import { unwrapActionResult } from '@/types/api/action-result';
import { toApiDomainError } from '@/types/api/domain-error';
import type {
    AdminBillingPagosQuery,
    AdminBillingSucursalesQuery,
    AdminBillingSuscripcionesQuery,
} from '@/types/domain/adminAnalytics';
import type { AdminQueryOptions } from '@/hooks/admin/useAdminDashboard';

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
    filters: AdminBillingSuscripcionesQuery,
    options: AdminQueryOptions = {}
) {
    return useQuery({
        enabled: options.enabled ?? true,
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

/** Recalcula el estado de billing de una sucursal y refresca las vistas del admin. */
export function useAdminRefreshSucursalCompliance() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ negId, sucId }: { negId: number; sucId: number }) =>
            unwrapActionResult(
                await adminRefreshSucursalComplianceAction(negId, sucId)
            ),
        retry: false,
        // También si falla: el back pudo commitear antes del error.
        onSettled: async () => {
            await queryClient.invalidateQueries({ queryKey: adminQueryKeys.root });
        },
    });
}

const COMPLIANCE_REFRESH_POLL_MS = 2000;
/** Igual que REVALIDATE_CATALOG (15 min), la ventana de los listados públicos en Next. */
const PUBLIC_LISTINGS_WINDOW_MS = 15 * 60 * 1000;

/** Estado del recálculo masivo; consulta cada 2 s mientras está en curso. */
export function useAdminComplianceRefreshStatus() {
    return useQuery({
        queryKey: adminQueryKeys.billing.complianceRefresh(),
        queryFn: async () => {
            try {
                return await api.getComplianceRefreshStatus();
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        refetchInterval: (query) =>
            query.state.data?.data?.estado === 'en_curso'
                ? COMPLIANCE_REFRESH_POLL_MS
                : false,
        // Siempre fresco: un job lanzado desde otra pestaña aparece al volver o al montar.
        staleTime: 0,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
    });
}

/** Inicia el recálculo masivo; el estado inicial arranca el polling. */
export function useAdminStartComplianceRefresh() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () =>
            unwrapActionResult(await adminStartComplianceRefreshAction()),
        retry: false,
        onSuccess: (response) => {
            queryClient.setQueryData(adminQueryKeys.billing.complianceRefresh(), response);
        },
        onError: async () => {
            await queryClient.invalidateQueries({
                queryKey: adminQueryKeys.billing.complianceRefresh(),
            });
        },
    });
}

/**
 * Sigue un recálculo masivo: devuelve el job y, cuando uno que se vio en curso termina,
 * refresca el listado del admin y los listados públicos.
 */
export function useAdminComplianceRefreshJob() {
    const queryClient = useQueryClient();
    const statusQuery = useAdminComplianceRefreshStatus();
    const start = useAdminStartComplianceRefresh();
    const job = statusQuery.data?.data ?? null;
    const [watchedJobId, setWatchedJobId] = useState<string | null>(null);
    const settledJobIdRef = useRef<string | null>(null);

    const isRunning = job?.estado === 'en_curso';
    if (isRunning && watchedJobId !== job.job_id) {
        setWatchedJobId(job.job_id);
    }

    useEffect(() => {
        if (!job || job.estado === 'en_curso') return;
        if (settledJobIdRef.current === job.job_id) return;
        const watched = job.job_id === watchedJobId;
        // Un job que terminó sin esta pantalla mirando pudo cambiar estados: se revalidan
        // los listados públicos mientras sigan dentro de su ventana de cache.
        if (!watched && !complianceJobFinishedWithin(job, PUBLIC_LISTINGS_WINDOW_MS)) return;
        settledJobIdRef.current = job.job_id;
        if (watched) {
            void queryClient.invalidateQueries({ queryKey: adminQueryKeys.billing.sucursales() });
        }
        void adminRevalidateBillingVisibilityAction();
    }, [job, watchedJobId, queryClient]);

    return {
        job,
        isRunning,
        /** Solo se muestra el resultado de un job que esta pantalla vio correr. */
        watchedJob: job && job.job_id === watchedJobId ? job : null,
        start,
    };
}
