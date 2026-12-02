import { useEffect, useMemo, useState } from 'react';

export const ENCARGADO_LIST_PAGE_SIZE = 10;

export type ClientPaginationResult<T> = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  pageItems: T[];
  setPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  canNext: boolean;
  canPrev: boolean;
};

/**
 * Paginación local sobre un array ya filtrado.
 * `resetKey` (p. ej. search + filter) vuelve a página 1.
 */
export function useClientPagination<T>(
  items: T[],
  options?: { pageSize?: number; resetKey?: string }
): ClientPaginationResult<T> {
  const pageSize = options?.pageSize ?? ENCARGADO_LIST_PAGE_SIZE;
  const resetKey = options?.resetKey ?? '';
  const [page, setPageState] = useState(1);

  useEffect(() => {
    setPageState(1);
  }, [resetKey]);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1);
  const pageSafe = Math.min(Math.max(1, page), totalPages);

  const pageItems = useMemo(() => {
    const start = (pageSafe - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, pageSafe, pageSize]);

  function setPage(next: number) {
    setPageState(Math.min(Math.max(1, next), totalPages));
  }

  return {
    page: pageSafe,
    pageSize,
    totalItems,
    totalPages,
    pageItems,
    setPage,
    nextPage: () => setPage(pageSafe + 1),
    prevPage: () => setPage(pageSafe - 1),
    canNext: pageSafe < totalPages,
    canPrev: pageSafe > 1,
  };
}
