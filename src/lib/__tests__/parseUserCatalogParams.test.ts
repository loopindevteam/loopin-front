import {
    nextSortOrder,
    parseCategoriaParam,
    parseCuponesTabParam,
    parseNameOrderParam,
    parseSortPointsParam,
} from '@/lib/client/parseUserCatalogParams';

describe('parseUserCatalogParams', () => {
    test('parseNameOrderParam acepta asc, desc o none', () => {
        expect(parseNameOrderParam('asc')).toBe('asc');
        expect(parseNameOrderParam('desc')).toBe('desc');
        expect(parseNameOrderParam(undefined)).toBe('none');
        expect(parseNameOrderParam('invalid')).toBe('none');
    });

    test('parseCategoriaParam valida ids positivos', () => {
        expect(parseCategoriaParam('3')).toBe(3);
        expect(parseCategoriaParam(undefined)).toBeNull();
        expect(parseCategoriaParam('0')).toBeNull();
        expect(parseCategoriaParam('abc')).toBeNull();
    });

    test('parseCuponesTabParam default activos', () => {
        expect(parseCuponesTabParam('inactivos')).toBe('inactivos');
        expect(parseCuponesTabParam(undefined)).toBe('activos');
    });

    test('nextSortOrder cicla none → asc → desc → none', () => {
        expect(nextSortOrder('none')).toBe('asc');
        expect(nextSortOrder('asc')).toBe('desc');
        expect(nextSortOrder('desc')).toBe('none');
    });

    test('parseSortPointsParam es simétrico a nameOrder', () => {
        expect(parseSortPointsParam('desc')).toBe('desc');
        expect(parseSortPointsParam('')).toBe('none');
    });
});
