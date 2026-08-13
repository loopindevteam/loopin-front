import {
    apiPaginationIsTrusted,
    filterApiPageLocal,
} from '@/lib/pagination/filterApiPageLocal';

const items = Array.from({ length: 26 }, (_, i) => ({
    id: i + 1,
    name: `item-${i + 1}`,
}));

describe('apiPaginationIsTrusted', () => {
    test('rechaza cuando el API devuelve más ítems que el limite pedido', () => {
        expect(
            apiPaginationIsTrusted(26, 5, {
                limite: 50,
                hay_mas: false,
                siguiente_cursor: null,
            })
        ).toBe(false);
    });

    test('rechaza cuando el limite del API no coincide con el pedido', () => {
        expect(
            apiPaginationIsTrusted(5, 5, {
                limite: 20,
                hay_mas: true,
                siguiente_cursor: 5,
            })
        ).toBe(false);
    });

    test('acepta una página válida del API', () => {
        expect(
            apiPaginationIsTrusted(5, 5, {
                limite: 5,
                hay_mas: true,
                siguiente_cursor: 5,
            })
        ).toBe(true);
    });
});

describe('filterApiPageLocal', () => {
    test('pagina en cliente cuando el API ignora limite', () => {
        const { data, paginacion } = filterApiPageLocal({
            items,
            params: { limite: 5, search: '', order: 'asc' },
            apiPag: { limite: 50, hay_mas: false, siguiente_cursor: null },
            filterOptions: {
                searchFields: (item) => [item.name],
            },
        });

        expect(data).toHaveLength(5);
        expect(data[0].id).toBe(1);
        expect(paginacion.total).toBe(26);
        expect(paginacion.hay_mas).toBe(true);
        expect(paginacion.siguiente_cursor).toBe(5);
    });

    test('aplica search en cliente sin refetch', () => {
        const { data, paginacion } = filterApiPageLocal({
            items,
            params: { limite: 50, search: 'item-2', order: 'asc' },
            apiPag: { limite: 50, hay_mas: false, siguiente_cursor: null },
            filterOptions: {
                searchFields: (item) => [item.name],
            },
        });

        expect(data.map((d) => d.id)).toEqual([2, 20, 21, 22, 23, 24, 25, 26]);
        expect(paginacion.total).toBe(8);
    });

    test('confía en paginacion del API cuando respeta limite', () => {
        const page = items.slice(0, 5);
        const { data, paginacion } = filterApiPageLocal({
            items: page,
            params: { limite: 5, cursor: 0, search: '', order: 'asc' },
            apiPag: {
                limite: 5,
                hay_mas: true,
                siguiente_cursor: 5,
                total: 26,
            },
            filterOptions: {
                searchFields: (item) => [item.name],
            },
        });

        expect(data).toHaveLength(5);
        expect(paginacion.hay_mas).toBe(true);
        expect(paginacion.siguiente_cursor).toBe(5);
        expect(paginacion.total).toBe(26);
    });
});
