import { QueryClient } from '@tanstack/react-query';
import { readQueryPaginationTotal } from '../readQueryPaginationTotal';

describe('readQueryPaginationTotal', () => {
    it('returns the highest total among matching cached queries', () => {
        const queryClient = new QueryClient();
        queryClient.setQueryData(['productos', 'sucursal', 1, 10], {
            productos: [],
            paginacion: { total: 5, count: 5 },
        });
        queryClient.setQueryData(['productos', 'sucursal', null, 20], {
            productos: [],
            paginacion: { total: 12, count: 12 },
        });

        expect(readQueryPaginationTotal(queryClient, ['productos', 'sucursal'])).toBe(12);
    });

    it('returns undefined when cache is empty', () => {
        const queryClient = new QueryClient();
        expect(readQueryPaginationTotal(queryClient, ['compras-historial'])).toBeUndefined();
    });

    it('falls back to count when total is missing', () => {
        const queryClient = new QueryClient();
        queryClient.setQueryData(['compras-historial'], {
            compras: [],
            paginacion: { count: 7 },
        });

        expect(readQueryPaginationTotal(queryClient, ['compras-historial'])).toBe(7);
    });
});
