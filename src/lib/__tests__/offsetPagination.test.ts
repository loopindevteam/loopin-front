import { paginateList } from '@/lib/pagination/offsetPagination';

describe('paginateList', () => {
    const items = Array.from({ length: 10 }, (_, i) => ({ id: i + 1 }));

    test('devuelve la primera página con total y hay_mas', () => {
        const { items: pageItems, paginacion } = paginateList(items, {
            limite: 3,
            search: '',
            order: 'asc',
        });

        expect(pageItems).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
        expect(paginacion).toMatchObject({
            limite: 3,
            total: 10,
            count: 3,
            hay_mas: true,
            siguiente_cursor: 3,
        });
    });

    test('devuelve la última página parcial', () => {
        const { items: pageItems, paginacion } = paginateList(items, {
            cursor: 9,
            limite: 3,
            search: '',
            order: 'asc',
        });

        expect(pageItems).toEqual([{ id: 10 }]);
        expect(paginacion.hay_mas).toBe(false);
    });

    test('aplica filtro antes de paginar', () => {
        const data = [
            { id: 1, ticket: 'A-100' },
            { id: 2, ticket: 'B-200' },
            { id: 3, ticket: 'A-300' },
        ];

        const { items: pageItems, paginacion } = paginateList(
            data,
            { limite: 10, search: 'a', order: 'asc' },
            (row) => row.ticket.toLowerCase().includes('a')
        );

        expect(pageItems).toHaveLength(2);
        expect(paginacion.total).toBe(2);
    });
});
