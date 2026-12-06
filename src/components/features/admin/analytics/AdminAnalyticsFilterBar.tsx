'use client';

import { ADMIN_ANALYTICS_COPY } from '@/lib/business/adminAnalytics';
import { getAdminDateRangeError } from '@/lib/business/adminAnalytics/adminDateRange';
import type { useAdminAnalyticsFilters } from '@/hooks/admin/useAdminAnalyticsFilters';

type FiltersApi = ReturnType<typeof useAdminAnalyticsFilters>;

type AdminAnalyticsFilterBarProps = {
    filtersApi: FiltersApi;
    showDates?: boolean;
    extra?: React.ReactNode;
};

export default function AdminAnalyticsFilterBar({
    filtersApi,
    showDates = true,
    extra,
}: AdminAnalyticsFilterBarProps) {
    const {
        filters,
        replaceFilters,
        clearFilters,
        negocios,
        sucursales,
        isLoadingFiltros,
    } = filtersApi;

    const copy = ADMIN_ANALYTICS_COPY.filterBar;
    // El back rechaza el rango con este mismo criterio: se avisa junto a las fechas.
    const dateError = showDates
        ? getAdminDateRangeError(filters.fecha_desde, filters.fecha_hasta)
        : null;
    const hasFilters =
        Boolean(filters.fecha_desde) ||
        Boolean(filters.fecha_hasta) ||
        filters.neg_id != null ||
        filters.suc_id != null;

    return (
        <div className="flex flex-col gap-3 rounded-[1.25rem] border border-[var(--violet-0)] bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-end gap-3">
                {showDates ? (
                    <>
                        <label className="flex min-w-35 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                            {copy.fechaDesde}
                            <input
                                type="date"
                                value={filters.fecha_desde ?? ''}
                                onChange={(e) =>
                                    replaceFilters({
                                        fecha_desde: e.target.value || undefined,
                                    })
                                }
                                className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium text-gray-900"
                            />
                        </label>
                        <label className="flex min-w-35 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                            {copy.fechaHasta}
                            <input
                                type="date"
                                value={filters.fecha_hasta ?? ''}
                                onChange={(e) =>
                                    replaceFilters({
                                        fecha_hasta: e.target.value || undefined,
                                    })
                                }
                                className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium text-gray-900"
                            />
                        </label>
                    </>
                ) : null}

                <label className="flex min-w-45 flex-1 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                    {copy.negocio}
                    <select
                        value={filters.neg_id ?? ''}
                        disabled={isLoadingFiltros}
                        onChange={(e) => {
                            const value = e.target.value;
                            replaceFilters({
                                neg_id: value ? Number(value) : undefined,
                                suc_id: undefined,
                            });
                        }}
                        className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium text-gray-900"
                    >
                        <option value="">{copy.allNegocios}</option>
                        {negocios.map((n) => (
                            <option key={n.neg_id} value={n.neg_id}>
                                {n.neg_nom}
                                {!n.neg_activo ? ' (inactivo)' : ''}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="flex min-w-45 flex-1 flex-col gap-1 text-xs font-semibold text-[var(--violet)]">
                    {copy.sucursal}
                    <select
                        value={filters.suc_id ?? ''}
                        disabled={filters.neg_id == null || isLoadingFiltros}
                        onChange={(e) => {
                            const value = e.target.value;
                            replaceFilters({
                                suc_id: value ? Number(value) : undefined,
                            });
                        }}
                        className="rounded-xl border border-[var(--violet-0)] bg-white px-3 py-2 text-sm font-medium text-gray-900 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <option value="">
                            {filters.neg_id == null
                                ? copy.selectNegocioFirst
                                : copy.allSucursales}
                        </option>
                        {sucursales.map((s) => (
                            <option key={s.suc_id} value={s.suc_id}>
                                {s.suc_nom}
                                {!s.suc_activo ? ' (inactiva)' : ''}
                            </option>
                        ))}
                    </select>
                </label>

                {extra}

                {hasFilters ? (
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="rounded-xl border border-[var(--violet-0)] px-3 py-2 text-sm font-semibold text-[var(--violet)] transition-colors hover:bg-[var(--violet-0)]"
                    >
                        {copy.clear}
                    </button>
                ) : null}
            </div>
            {dateError ? (
                <p role="alert" className="text-xs text-[var(--lp-color-danger)]">
                    {dateError}
                </p>
            ) : null}
        </div>
    );
}
