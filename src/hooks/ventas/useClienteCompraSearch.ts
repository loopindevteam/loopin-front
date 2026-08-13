'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { VentaService } from '@/api/endpoints/venta';
import { TarjetaService } from '@/api/endpoints/tarjeta';
import { toApiDomainError } from '@/types/api/domain-error';
import type {
    ClienteCompraSearchMode,
    ClienteCompraSearchPayload,
    ClienteCompraSearchResult,
} from '@/types/venta';

const DEBOUNCE_MS = 350;
const MIN_NAME_CHARS = 3;

function isAbortError(error: unknown): boolean {
    return (
        (error instanceof DOMException && error.name === 'AbortError') ||
        (error instanceof Error && error.name === 'AbortError')
    );
}

function buildPayload(
    mode: ClienteCompraSearchMode,
    query: string,
    apellido: string
): ClienteCompraSearchPayload | null {
    const q = query.trim();
    const ape = apellido.trim();

    if (mode === 'dni') {
        if (!/^\d{7,8}$/.test(q)) return null;
        return { dni: q };
    }

    if (mode === 'cli_id') {
        if (!/^\d+$/.test(q)) return null;
        const id = Number(q);
        if (!Number.isFinite(id) || id <= 0) return null;
        return { cli_id: id };
    }

    const nombreOk = q.length >= MIN_NAME_CHARS;
    const apellidoOk = ape.length >= MIN_NAME_CHARS;
    if (!nombreOk && !apellidoOk) return null;

    const payload: { nombre?: string; apellido?: string } = {};
    if (nombreOk) payload.nombre = q;
    if (apellidoOk) payload.apellido = ape;
    return payload;
}

export interface UseClienteCompraSearchReturn {
    mode: ClienteCompraSearchMode;
    setMode: (mode: ClienteCompraSearchMode) => void;
    query: string;
    setQuery: (value: string) => void;
    apellido: string;
    setApellido: (value: string) => void;
    results: ClienteCompraSearchResult[];
    selected: ClienteCompraSearchResult | null;
    selectResult: (result: ClienteCompraSearchResult) => void;
    clearSelection: () => void;
    isSearching: boolean;
    searchError: string | null;
    /** DNI ingresado cuando el modo es dni (para el payload de alta). */
    dniForAlta: string | null;
    canContinue: boolean;
    isReactivating: boolean;
    reactivateSelected: () => Promise<void>;
    reset: () => void;
}

export function useClienteCompraSearch(): UseClienteCompraSearchReturn {
    const ventaServiceRef = useRef(new VentaService());
    const tarjetaServiceRef = useRef(new TarjetaService());

    const [mode, setModeState] = useState<ClienteCompraSearchMode>('dni');
    const [query, setQueryState] = useState('');
    const [apellido, setApellidoState] = useState('');
    const [results, setResults] = useState<ClienteCompraSearchResult[]>([]);
    const [selected, setSelected] = useState<ClienteCompraSearchResult | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [isReactivating, setIsReactivating] = useState(false);
    const [dniForAlta, setDniForAlta] = useState<string | null>(null);

    const abortRef = useRef<AbortController | null>(null);
    const requestIdRef = useRef(0);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearTimers = useCallback(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
            debounceRef.current = null;
        }
        abortRef.current?.abort();
        abortRef.current = null;
    }, []);

    const reset = useCallback(() => {
        clearTimers();
        setModeState('dni');
        setQueryState('');
        setApellidoState('');
        setResults([]);
        setSelected(null);
        setIsSearching(false);
        setSearchError(null);
        setIsReactivating(false);
        setDniForAlta(null);
    }, [clearTimers]);

    const runSearch = useCallback(
        async (
            nextMode: ClienteCompraSearchMode,
            nextQuery: string,
            nextApellido: string
        ) => {
            const payload = buildPayload(nextMode, nextQuery, nextApellido);
            if (!payload) {
                setResults([]);
                setIsSearching(false);
                setSearchError(null);
                return;
            }

            abortRef.current?.abort();
            const controller = new AbortController();
            abortRef.current = controller;
            const requestId = ++requestIdRef.current;

            setIsSearching(true);
            setSearchError(null);

            try {
                const response = await ventaServiceRef.current.buscarClientes(
                    payload,
                    controller.signal
                );
                if (requestId !== requestIdRef.current) return;

                const list = response.data ?? [];
                setResults(list);

                setSelected((prev) => {
                    if (prev) {
                        const refreshed = list.find((c) => c.cli_id === prev.cli_id);
                        if (refreshed) return refreshed;
                    }

                    if (
                        (nextMode === 'dni' || nextMode === 'cli_id') &&
                        list.length === 1
                    ) {
                        return list[0];
                    }

                    if (nextMode === 'dni' || nextMode === 'cli_id') {
                        return null;
                    }

                    return prev;
                });

                if (nextMode === 'dni' && list.length === 1) {
                    setDniForAlta(nextQuery.trim());
                } else if (nextMode === 'dni' || nextMode === 'cli_id') {
                    if (list.length !== 1) setDniForAlta(null);
                    if (nextMode === 'cli_id') setDniForAlta(null);
                }
            } catch (error) {
                if (isAbortError(error) || requestId !== requestIdRef.current) {
                    return;
                }
                const domain = toApiDomainError(error);
                setResults([]);
                setSelected(null);
                setDniForAlta(null);
                setSearchError(
                    domain.code === 'RATE_LIMITED'
                        ? 'Demasiadas búsquedas. Esperá un momento e intentá de nuevo.'
                        : domain.message || 'No se pudo buscar el cliente'
                );
            } finally {
                if (requestId === requestIdRef.current) {
                    setIsSearching(false);
                }
            }
        },
        []
    );

    const scheduleSearch = useCallback(
        (
            nextMode: ClienteCompraSearchMode,
            nextQuery: string,
            nextApellido: string
        ) => {
            if (debounceRef.current) clearTimeout(debounceRef.current);

            const payload = buildPayload(nextMode, nextQuery, nextApellido);
            if (!payload) {
                abortRef.current?.abort();
                setResults([]);
                setIsSearching(false);
                setSearchError(null);
                if (nextMode !== 'nombre') {
                    setSelected(null);
                    setDniForAlta(null);
                }
                return;
            }

            debounceRef.current = setTimeout(() => {
                void runSearch(nextMode, nextQuery, nextApellido);
            }, DEBOUNCE_MS);
        },
        [runSearch]
    );

    const setMode = useCallback(
        (next: ClienteCompraSearchMode) => {
            clearTimers();
            setModeState(next);
            setQueryState('');
            setApellidoState('');
            setResults([]);
            setSelected(null);
            setSearchError(null);
            setDniForAlta(null);
            setIsSearching(false);
        },
        [clearTimers]
    );

    const setQuery = useCallback(
        (value: string) => {
            setQueryState(value);
            setSelected(null);
            setDniForAlta(null);
            scheduleSearch(mode, value, apellido);
        },
        [mode, apellido, scheduleSearch]
    );

    const setApellido = useCallback(
        (value: string) => {
            setApellidoState(value);
            setSelected(null);
            setDniForAlta(null);
            scheduleSearch(mode, query, value);
        },
        [mode, query, scheduleSearch]
    );

    const selectResult = useCallback(
        (result: ClienteCompraSearchResult) => {
            setSelected(result);
            setSearchError(null);
            if (mode === 'dni' && /^\d{7,8}$/.test(query.trim())) {
                setDniForAlta(query.trim());
            } else {
                setDniForAlta(null);
            }
        },
        [mode, query]
    );

    const clearSelection = useCallback(() => {
        setSelected(null);
        setDniForAlta(null);
    }, []);

    const reactivateSelected = useCallback(async () => {
        if (!selected) return;
        setIsReactivating(true);
        setSearchError(null);
        try {
            await tarjetaServiceRef.current.updateEstadoTarjeta(selected.cli_id, 1);
            await runSearch(mode, query, apellido);
        } catch (error) {
            const domain = toApiDomainError(error);
            setSearchError(
                domain.message || 'No se pudo reactivar la tarjeta del cliente'
            );
            throw error;
        } finally {
            setIsReactivating(false);
        }
    }, [selected, mode, query, apellido, runSearch]);

    useEffect(() => () => clearTimers(), [clearTimers]);

    const canContinue =
        selected != null &&
        selected.estado_tarjeta_sucursal !== 'inactiva' &&
        (dniForAlta != null || selected.cli_id > 0);

    return {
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
        dniForAlta,
        canContinue,
        isReactivating,
        reactivateSelected,
        reset,
    };
}
