// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-12, D-10).
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiDomainError } from '@loopin/api-client';
import type { ClienteCompraSearchResult } from '@loopin/api-contracts';
import { useBuscarClienteCompra } from './useVentas';

const DEBOUNCE_MS = 350;
const MIN_NAME_CHARS = 3;

export type ClienteCompraSearchMode = 'auto' | 'dni';

function parseDniForAlta(query: string): string | null {
  const trimmed = query.trim();
  return /^\d{7,8}$/.test(trimmed) ? trimmed : null;
}

function buildPayload(mode: ClienteCompraSearchMode, query: string) {
  const trimmed = query.trim();

  if (mode === 'dni') {
    if (!/^\d{7,8}$/.test(trimmed)) return null;
    return { dni: trimmed as string };
  }

  if (/^\d+$/.test(trimmed)) {
    if (!/^\d{7,8}$/.test(trimmed)) return null;
    return { dni: trimmed };
  }

  if (trimmed.length < MIN_NAME_CHARS) return null;
  return { nombre: trimmed };
}

function isReadyToSearch(mode: ClienteCompraSearchMode, query: string) {
  return buildPayload(mode, query) != null;
}

export function useClienteCompraSearch(options?: { mode?: ClienteCompraSearchMode }) {
  const mode = options?.mode ?? 'auto';
  const [query, setQueryState] = useState('');
  const [results, setResults] = useState<ClienteCompraSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const mutation = useBuscarClienteCompra();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  const invalidateInFlight = useCallback(() => {
    requestIdRef.current += 1;
    setIsSearching(false);
  }, []);

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
  }, []);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    const trimmed = query.trim();
    // Descarta respuestas viejas apenas cambia el texto (evita “Buscando…” pegado).
    invalidateInFlight();

    const payload = buildPayload(mode, trimmed);
    if (!payload) {
      setResults([]);
      setSearchError(null);
      setHasSearched(false);
      return;
    }

    timeoutRef.current = setTimeout(() => {
      const requestId = ++requestIdRef.current;
      setIsSearching(true);
      setSearchError(null);
      setHasSearched(false);

      mutation.mutate(payload, {
        onSuccess: (response) => {
          if (requestId !== requestIdRef.current) return;
          setResults(response.data ?? []);
          setHasSearched(true);
          setIsSearching(false);
        },
        onError: (error) => {
          if (requestId !== requestIdRef.current) return;
          setResults([]);
          setHasSearched(true);
          setIsSearching(false);
          if (error instanceof ApiDomainError) {
            setSearchError(
              error.code === 'RATE_LIMITED'
                ? 'Demasiadas búsquedas. Esperá un momento e intentá de nuevo.'
                : error.message || 'No se pudo buscar el cliente.',
            );
            return;
          }
          setSearchError('No se pudo buscar el cliente.');
        },
      });
    }, DEBOUNCE_MS);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, mode, invalidateInFlight]);

  return {
    mode,
    query,
    setQuery,
    results,
    dniForAlta: parseDniForAlta(query),
    isSearching,
    searchError,
    hasSearched,
    isQueryReady: isReadyToSearch(mode, query),
  };
}
