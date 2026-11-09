'use client';

import type { ListSearchDefaults, ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { parseListSearchParamsSync } from '@/lib/server/page/parseListSearchParams';
import { useListUrlStateOffline } from '@/lib/client/useListUrlStateOffline';
import {
    useListUrlStateSynced,
    type UseListUrlStateSyncedOptions,
} from '@/lib/client/useListUrlStateSynced';

/** Parseo síncrono (cliente) — debe coincidir con `parseListSearchParams` del servidor */
export function parseListSearchParamsFromUrl(
    params: URLSearchParams,
    defaults: ListSearchDefaults = {}
): ListSearchParams {
    const resolved: Record<string, string | undefined> = {};
    params.forEach((value, key) => {
        resolved[key] = value;
    });
    return parseListSearchParamsSync(resolved, defaults);
}

export type { UrlParamPatch } from '@/lib/client/useListUrlStateSynced';

export interface UseListUrlStateOptions extends UseListUrlStateSyncedOptions {
    /** Si false, estado offline sin useSearchParams (seguro fuera de Suspense) */
    enabled?: boolean;
}

/**
 * URL como fuente de verdad para listas paginadas.
 * `enabled: false` evita useSearchParams — estable por instancia de hook.
 */
export function useListUrlState(options: UseListUrlStateOptions = {}) {
    const { enabled = true, ...rest } = options;

    // `enabled` es estable por instancia del hook, así que el orden de hooks no cambia entre renders.
    // Verificado el 09/11/2026: todos los usos lo derivan de props fijas (`Boolean(initialListParams)`
    // en los hooks de listas, que solo pasan las páginas de /res) o usan el default `true`.
    // Un uso nuevo que lo haga depender de estado tiene que reestructurar este hook.
    if (!enabled) {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        return useListUrlStateOffline(rest);
    }

    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useListUrlStateSynced(rest);
}
