import { ApiHttpError } from '@/types/api/api-error';
import { ApiDomainError, toApiDomainError } from '@/types/api/domain-error';
import { toActionResult } from '@/types/api/action-result';
import {
    applyServerErrors,
    isFullyMarked,
    mapServerFieldErrors,
    serverFieldMessage,
} from '@/lib/forms/applyServerErrors';
import { marksFormField } from '@/lib/business/promotions/couponServerFields';

function problem(errors: Array<{ campo: string; detail: string }>, status = 422) {
    return new ApiHttpError(errors[0]?.detail ?? 'Error', status, {
        type: 'urn:loopin:error:validation-error',
        status,
        code: 'VALIDATION_ERROR',
        detail: errors[0]?.detail ?? 'Error',
        errors: errors.map((item) => ({ ...item, code: 'VALIDATION_ERROR' })),
    });
}

async function actionError(error: unknown) {
    const result = await toActionResult(async () => {
        throw error;
    });
    if (result.ok) throw new Error('expected failure');
    return result.error;
}

describe('mapServerFieldErrors', () => {
    const fieldMap = {
        'sucursal.suc_dir': 'direccion',
        suc_nom: 'nombre',
    } as const;

    it('reads the HTTP error, the domain error and the action payload alike', async () => {
        const http = problem([{ campo: 'sucursal.suc_nom', detail: 'Ingresá el nombre.' }]);
        const expected = [{ field: 'nombre', message: 'Ingresá el nombre.' }];

        expect(mapServerFieldErrors(http, fieldMap)).toEqual(expected);
        expect(mapServerFieldErrors(toApiDomainError(http), fieldMap)).toEqual(expected);
        expect(mapServerFieldErrors(await actionError(http), fieldMap)).toEqual(expected);
    });

    it('prefers the full path and falls back to the last segment', () => {
        const error = problem([
            { campo: 'sucursal.suc_dir', detail: 'Revisá la dirección.' },
            { campo: 'negocio.suc_nom', detail: 'Ingresá el nombre.' },
        ]);
        expect(mapServerFieldErrors(error, fieldMap)).toEqual([
            { field: 'direccion', message: 'Revisá la dirección.' },
            { field: 'nombre', message: 'Ingresá el nombre.' },
        ]);
    });

    it('ignores unmapped fields and repeats each form field once', () => {
        const error = problem([
            { campo: 'pro_id', detail: 'Elegí el producto.' },
            { campo: 'suc_nom', detail: 'Primero.' },
            { campo: 'suc_nom', detail: 'Segundo.' },
        ]);
        expect(mapServerFieldErrors(error, fieldMap)).toEqual([
            { field: 'nombre', message: 'Primero.' },
        ]);
    });

    it('does not mark fields from an invalid API response', () => {
        const invalid = ApiDomainError.invalidResponse(
            'el comercio',
            { fieldErrors: { suc_nom: ['Required'] } },
            {}
        );
        expect(mapServerFieldErrors(invalid, fieldMap)).toEqual([]);
        expect(mapServerFieldErrors(new Error('boom'), fieldMap)).toEqual([]);
        expect(mapServerFieldErrors(null, fieldMap)).toEqual([]);
    });

    it('returns the first message for forms without react-hook-form', () => {
        const error = problem([{ campo: 'payer_email', detail: 'Revisá el email.' }]);
        expect(serverFieldMessage(error, { payer_email: 'email' })).toBe('Revisá el email.');
        expect(serverFieldMessage(error, { otro: 'otro' })).toBeNull();
    });
});

describe('isFullyMarked', () => {
    const fieldMap = { cod_prom_nom: 'beneficio', cod_prom_desc: 'beneficio', cod_prom_tyc: 'tyc' };

    it('is true when every rejected field is in the map, also two into one form field', () => {
        const error = problem([
            { campo: 'cod_prom_nom', detail: 'Cambiá el nombre.' },
            { campo: 'cod_prom_desc', detail: 'Cambiá la descripción.' },
        ]);
        expect(isFullyMarked(error, fieldMap)).toBe(true);
    });

    it('is false with a field outside the map or without fields', () => {
        expect(
            isFullyMarked(
                problem([
                    { campo: 'cod_prom_tyc', detail: 'Cambiá los términos.' },
                    { campo: 'pro_id', detail: 'Elegí el producto.' },
                ]),
                fieldMap
            )
        ).toBe(false);
        expect(isFullyMarked(problem([]), fieldMap)).toBe(false);
    });

    it('checks the union of the maps for coupon flows', () => {
        const error = problem([
            { campo: 'cod_prom_desc', detail: 'Cambiá la descripción.' },
            { campo: 'cod_prom_tyc', detail: 'Cambiá los términos.' },
        ]);
        expect(marksFormField(error, { cod_prom_desc: 'beneficio' }, { cod_prom_tyc: 'tyc' })).toBe(true);
        expect(marksFormField(error, { cod_prom_desc: 'beneficio' })).toBe(false);
    });
});

describe('applyServerErrors', () => {
    it('marks each field as a server error and focuses only the first', () => {
        const setError = jest.fn();
        const error = problem([
            { campo: 'cod_prom_desc', detail: 'Cambiá la descripción.' },
            { campo: 'cod_prom_tyc', detail: 'Cambiá los términos.' },
        ]);

        const marked = applyServerErrors<{ descripcion: string; terminos: string }>(
            error,
            setError,
            { cod_prom_desc: 'descripcion', cod_prom_tyc: 'terminos' }
        );

        expect(marked).toBe(true);
        expect(setError).toHaveBeenNthCalledWith(
            1,
            'descripcion',
            { type: 'server', message: 'Cambiá la descripción.' },
            { shouldFocus: true }
        );
        expect(setError).toHaveBeenNthCalledWith(
            2,
            'terminos',
            { type: 'server', message: 'Cambiá los términos.' },
            { shouldFocus: false }
        );
    });

    it('marks the mapped field and returns false when another one is not in the map', () => {
        const setError = jest.fn();
        const marked = applyServerErrors<{ monto: string }>(
            problem([
                { campo: 'com_monto', detail: 'Revisá el monto.' },
                { campo: 'usu_cli_dni', detail: 'Revisá el DNI.' },
            ]),
            setError,
            { com_monto: 'monto' }
        );
        expect(marked).toBe(false);
        expect(setError).toHaveBeenCalledWith(
            'monto',
            { type: 'server', message: 'Revisá el monto.' },
            { shouldFocus: true }
        );
    });

    it('returns false without touching the form when no field matches', () => {
        const setError = jest.fn();
        const marked = applyServerErrors<{ nombre: string }>(
            new ApiHttpError('Conflicto', 409, { type: 'urn:loopin:error:conflict', status: 409, code: 'CONFLICT', detail: 'Conflicto' }),
            setError,
            { suc_nom: 'nombre' }
        );
        expect(marked).toBe(false);
        expect(setError).not.toHaveBeenCalled();
    });
});
