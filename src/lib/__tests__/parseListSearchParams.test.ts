import { parseListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { parseListSearchParamsFromUrl } from '@/lib/client/useListUrlState';

describe('parseListSearchParams (server)', () => {
    test('aplica defaults cuando searchParams está vacío', async () => {
        const result = await parseListSearchParams({}, { limite: 15 });

        expect(result).toEqual({
            cursor: undefined,
            limite: 15,
            search: '',
            sort: undefined,
            order: 'asc',
        });
    });

    test('parsea cursor, limite, search, sort, order y categoria', async () => {
        const result = await parseListSearchParams({
            cursor: '30',
            limite: '25',
            search: '  ticket  ',
            sort: 'fecha',
            order: 'desc',
            categoria: '3',
        });

        expect(result).toMatchObject({
            cursor: 30,
            limite: 25,
            search: 'ticket',
            categoria: 3,
            sort: 'fecha',
            order: 'desc',
        });
    });

    test('acepta alias legacy limit en URL', async () => {
        const result = await parseListSearchParams({
            limit: '10',
            cursor: '20',
        });

        expect(result.limite).toBe(10);
        expect(result.cursor).toBe(20);
    });

    test('respeta maxLimite', async () => {
        const result = await parseListSearchParams(
            { limite: '999' },
            { maxLimite: 50 }
        );

        expect(result.limite).toBe(50);
    });
});

describe('parseListSearchParamsFromUrl (client)', () => {
    test('coincide con el parser del servidor para cursor y limite', () => {
        const params = new URLSearchParams('cursor=20&limite=10&search=foo&order=desc');
        const client = parseListSearchParamsFromUrl(params, { limite: 15 });

        expect(client).toMatchObject({
            cursor: 20,
            limite: 10,
            search: 'foo',
            order: 'desc',
        });
    });

    test('usa defaults.search cuando la URL no trae search', () => {
        const params = new URLSearchParams('limite=20');
        const client = parseListSearchParamsFromUrl(params, {
            limite: 20,
            search: 'inicial',
        });

        expect(client.search).toBe('inicial');
    });
});
