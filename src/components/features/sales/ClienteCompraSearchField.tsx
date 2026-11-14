'use client';

import React from 'react';
import { CreditCard, Hash, User, X, Loader2 } from 'lucide-react';
import Input from '@/components/ui/inputs/Input';
import type {
    ClienteCompraSearchMode,
    ClienteCompraSearchResult,
    EstadoTarjetaSucursal,
} from '@/types/venta';
import type { UseClienteCompraSearchReturn } from '@/hooks/ventas/useClienteCompraSearch';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

const MODES: {
    id: ClienteCompraSearchMode;
    label: string;
    icon: React.ReactNode;
}[] = [
    { id: 'dni', label: 'DNI', icon: <CreditCard size={14} /> },
    { id: 'cli_id', label: 'Nº cliente', icon: <Hash size={14} /> },
    { id: 'nombre', label: 'Nombre', icon: <User size={14} /> },
];

function estadoLabel(estado: EstadoTarjetaSucursal): string {
    if (estado === 'activa') return 'Activa';
    if (estado === 'inactiva') return 'Inactiva';
    return 'Sin tarjeta';
}

function estadoClass(estado: EstadoTarjetaSucursal): string {
    if (estado === 'activa') return 'text-[var(--lp-color-success)]';
    if (estado === 'inactiva') return 'text-[var(--lp-color-warning)]';
    return 'text-[var(--lp-color-text-secondary)]';
}

function formatClienteLine(c: ClienteCompraSearchResult): string {
    return `${c.cli_nom} ${c.cli_ape} · ···${c.dni_ultimos_3}`;
}

interface ClienteCompraSearchFieldProps {
    search: UseClienteCompraSearchReturn;
    disabled?: boolean;
    canReactivate: boolean;
    /** Defaults to DNI / Nº cliente / Nombre. Canje puede limitar a DNI. */
    allowedModes?: ClienteCompraSearchMode[];
}

export function ClienteCompraSearchField({
    search,
    disabled = false,
    canReactivate,
    allowedModes,
}: ClienteCompraSearchFieldProps) {
    const {
        mode,
        setMode,
        query,
        setQuery,
        apellido,
        setApellido,
        results,
        selected,
        selectResult,
        clearSelection,
        isSearching,
        searchError,
        isReactivating,
        reactivateSelected,
    } = search;

    const modes = allowedModes?.length
        ? MODES.filter((item) => allowedModes.includes(item.id))
        : MODES;

    const showList =
        !selected &&
        results.length > 0 &&
        (mode === 'nombre' || results.length > 1);

    const showEmpty =
        !selected &&
        !isSearching &&
        !searchError &&
        ((mode === 'dni' && /^\d{7,8}$/.test(query.trim())) ||
            (mode === 'cli_id' && /^\d+$/.test(query.trim()) && Number(query) > 0) ||
            (mode === 'nombre' &&
                (query.trim().length >= 3 || apellido.trim().length >= 3))) &&
        results.length === 0;

    return (
        <div className="space-y-3">
            {modes.length > 1 ? (
                <div className="flex flex-wrap gap-2">
                    {modes.map((item) => {
                        const active = mode === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                disabled={disabled}
                                onClick={() => setMode(item.id)}
                                className={cn(
                                    'inline-flex h-9 items-center gap-1.5 border px-3 text-sm font-medium transition-colors disabled:opacity-50',
                                    PANEL_CONTROL_RADIUS,
                                    active
                                        ? 'border-[var(--lp-color-action-primary)] bg-[var(--lp-color-action-secondary)] text-[var(--lp-color-action-on-secondary)]'
                                        : 'border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] text-[var(--lp-color-text-secondary)] hover:bg-[var(--lp-color-surface-subtle)]'
                                )}
                            >
                                {item.icon}
                                {item.label}
                            </button>
                        );
                    })}
                </div>
            ) : null}

            {selected ? (
                <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-3 py-2.5">
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-[var(--lp-color-text)]">
                                {formatClienteLine(selected)}
                            </p>
                            <p
                                className={`mt-0.5 text-sm ${estadoClass(
                                    selected.estado_tarjeta_sucursal
                                )}`}
                            >
                                Tarjeta: {estadoLabel(selected.estado_tarjeta_sucursal)}
                                {selected.estado_tarjeta_sucursal === 'sin_tarjeta'
                                    ? ' (se crea al registrar la venta)'
                                    : null}
                            </p>
                        </div>
                        <button
                            type="button"
                            aria-label="Quitar cliente"
                            disabled={disabled || isReactivating}
                            onClick={clearSelection}
                            className="shrink-0 rounded-[var(--lp-radius-md)] p-1 text-[var(--lp-color-text-secondary)] hover:bg-[var(--lp-color-surface)] hover:text-[var(--lp-color-text)] disabled:opacity-50"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {selected.estado_tarjeta_sucursal === 'inactiva' ? (
                        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] p-3 text-sm text-[var(--lp-color-warning)]">
                            <p>
                                La tarjeta está inactiva. No se puede registrar la venta
                                hasta reactivarla.
                            </p>
                            {canReactivate ? (
                                <button
                                    type="button"
                                    className={cn(panelToolbarBtnClass('primary'), 'mt-3')}
                                    disabled={disabled || isReactivating}
                                    onClick={() => {
                                        void reactivateSelected();
                                    }}
                                >
                                    {isReactivating ? 'Reactivando…' : 'Reactivar tarjeta'}
                                </button>
                            ) : (
                                <p className="mt-2 text-[var(--lp-color-text-secondary)]">
                                    Pedile a un encargado que reactive la tarjeta.
                                </p>
                            )}
                        </div>
                    ) : null}
                </div>
            ) : (
                <div className="space-y-3">
                    {mode === 'nombre' ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Input
                                label="Nombre"
                                variant="desktop"
                                compact
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Mínimo 3 caracteres"
                                icon={<User size={16} />}
                                disabled={disabled}
                            />
                            <Input
                                label="Apellido"
                                variant="desktop"
                                compact
                                value={apellido}
                                onChange={(e) => setApellido(e.target.value)}
                                placeholder="Mínimo 3 caracteres"
                                icon={<User size={16} />}
                                disabled={disabled}
                            />
                        </div>
                    ) : (
                        <Input
                            label={mode === 'dni' ? 'DNI del cliente *' : 'Nº de cliente *'}
                            variant="desktop"
                            compact
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={
                                mode === 'dni'
                                    ? '7 u 8 dígitos'
                                    : 'Número interno del cliente'
                            }
                            icon={
                                mode === 'dni' ? (
                                    <CreditCard size={16} />
                                ) : (
                                    <Hash size={16} />
                                )
                            }
                            allowOnlyNumbers
                            maxLength={mode === 'dni' ? 8 : 12}
                            disabled={disabled}
                        />
                    )}

                    {isSearching ? (
                        <div className="flex items-center gap-2 text-sm text-[var(--lp-color-text-secondary)]">
                            <Loader2 size={14} className="animate-spin" />
                            Buscando…
                        </div>
                    ) : null}

                    {searchError ? (
                        <p className="text-sm text-[var(--lp-color-danger)]">{searchError}</p>
                    ) : null}

                    {showEmpty ? (
                        <p className="text-sm text-[var(--lp-color-text-secondary)]">
                            No se encontró ningún cliente con ese criterio.
                        </p>
                    ) : null}

                    {showList ? (
                        <ul
                            role="listbox"
                            aria-label="Resultados de clientes"
                            className="max-h-48 overflow-y-auto rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)]"
                        >
                            {results.map((item) => (
                                <li key={item.cli_id}>
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={false}
                                        disabled={disabled}
                                        onClick={() => selectResult(item)}
                                        className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-[var(--lp-color-surface-subtle)] disabled:opacity-50"
                                    >
                                        <span className="min-w-0 truncate text-[var(--lp-color-text)]">
                                            {formatClienteLine(item)}
                                        </span>
                                        <span
                                            className={`shrink-0 text-xs ${estadoClass(
                                                item.estado_tarjeta_sucursal
                                            )}`}
                                        >
                                            {estadoLabel(item.estado_tarjeta_sucursal)}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </div>
            )}
        </div>
    );
}
