import {
    ApiHttpError,
    GENERIC_ERROR_MESSAGE,
    getApiErrorCode,
    isApiErrorCode,
    isApiProblem,
    readApiErrorInfo,
    resolveApiDetailMessage,
    type ApiErrorBody,
} from '@/types/api-error';
import { ApiDomainError, toApiDomainError } from '@/types/api/domain-error';
import { toActionResult, unwrapActionResult } from '@/types/api/action-result';
import { resolvePlanUpgradeRequiredPrompt } from '@/lib/business/plan/handlePlanLimitMutationError';

function problem(overrides: Partial<ApiErrorBody> & { code: string; status: number }): ApiErrorBody {
    return {
        type: `urn:loopin:error:${overrides.code.toLowerCase().replace(/_/g, '-')}`,
        title: 'Título',
        detail: 'Mensaje para el usuario.',
        instance: '/recurso',
        request_id: 'a1b2c3d4e5f6',
        ...overrides,
    };
}

function httpError(body: ApiErrorBody): ApiHttpError {
    const status = body.status ?? 500;
    return new ApiHttpError(resolveApiDetailMessage(body, status), status, body);
}

describe('Problem Details parsing', () => {
    it('recognizes the backend problem shape', () => {
        expect(isApiProblem(problem({ code: 'NOT_FOUND', status: 404 }))).toBe(true);
        expect(isApiProblem({ detail: 'Producto no encontrado' })).toBe(false);
        expect(isApiProblem({ code: 'FORBIDDEN', message: 'x', status: 403 })).toBe(false);
    });

    it('reads code, params, field errors and request id', () => {
        const body = problem({
            code: 'PLAN_LIMIT_REACHED',
            status: 409,
            params: { limite_codigo: 'productos_publicados_max' },
            errors: [{ campo: 'usuario.usu_dni', code: 'DNI_ALREADY_REGISTERED', detail: 'Ya existe.' }],
        });

        expect(readApiErrorInfo(body)).toEqual({
            code: 'PLAN_LIMIT_REACHED',
            params: { limite_codigo: 'productos_publicados_max' },
            fieldErrors: [
                { campo: 'usuario.usu_dni', code: 'DNI_ALREADY_REGISTERED', detail: 'Ya existe.' },
            ],
            requestId: 'a1b2c3d4e5f6',
        });
    });

    it('reads the previous typed detail the same way', () => {
        expect(
            readApiErrorInfo({
                detail: {
                    code: 'DNI_ALREADY_REGISTERED',
                    mensaje: 'Ya hay una cuenta.',
                    campo: 'usu_dni',
                    version_actual: '3',
                },
            })
        ).toEqual({
            code: 'DNI_ALREADY_REGISTERED',
            params: { version_actual: '3' },
            fieldErrors: [{ campo: 'usu_dni', code: 'DNI_ALREADY_REGISTERED', detail: 'Ya hay una cuenta.' }],
            requestId: null,
        });
    });

    it('reads the previous 422 list as field errors without the body prefix', () => {
        expect(
            readApiErrorInfo({
                detail: [{ loc: ['body', 'cliente', 'cli_nom'], msg: 'Falta completar el nombre.' }],
            }).fieldErrors
        ).toEqual([
            { campo: 'cliente.cli_nom', code: 'VALIDATION_ERROR', detail: 'Falta completar el nombre.' },
        ]);
    });

    it('shows the problem detail as the message', () => {
        expect(
            resolveApiDetailMessage(
                problem({ code: 'CONFLICT', status: 409, detail: 'La promoción cambió.' }),
                409
            )
        ).toBe('La promoción cambió.');
    });

    it('adds the support code to internal errors', () => {
        expect(
            resolveApiDetailMessage(
                problem({ code: 'INTERNAL_ERROR', status: 500, detail: GENERIC_ERROR_MESSAGE }),
                500
            )
        ).toBe(`${GENERIC_ERROR_MESSAGE} Si sigue pasando, escribinos con el código a1b2c3d4e5f6.`);
    });

    it('reads the code from errors, bodies and serialized action errors', () => {
        const body = problem({ code: 'USER_INACTIVE', status: 409 });

        expect(getApiErrorCode(body)).toBe('USER_INACTIVE');
        expect(getApiErrorCode({ data: body })).toBe('USER_INACTIVE');
        expect(getApiErrorCode(httpError(body))).toBe('USER_INACTIVE');
        expect(getApiErrorCode(toApiDomainError(httpError(body)))).toBe('USER_INACTIVE');
        expect(getApiErrorCode({ code: 'CONFLICT', apiCode: 'USER_INACTIVE' })).toBe('USER_INACTIVE');
        expect(getApiErrorCode(new ApiHttpError('Producto no encontrado', 404, { detail: 'x' }))).toBeNull();
    });

    it('falls back to the detail of a domain error built without apiCode', () => {
        const error = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            message: 'x',
            status: 422,
            detail: { code: 'LOCATION_FIELDS_REQUIRED', mensaje: 'x' },
        });

        expect(error.apiCode).toBeNull();
        expect(getApiErrorCode(error)).toBe('LOCATION_FIELDS_REQUIRED');
    });

    it('takes the request id from the header when the body has none', () => {
        const response = {
            headers: { get: (name: string) => (name === 'x-request-id' ? 'req-12345678' : null) },
        } as unknown as Response;
        const error = new ApiHttpError('No encontrado', 404, { detail: 'No encontrado' }, response);

        expect(error.requestId).toBe('req-12345678');
    });

    it('gives each error its own params and field errors', () => {
        const first = new ApiHttpError('Uno', 400, { detail: 'Uno' });
        const second = new ApiHttpError('Dos', 400, { detail: 'Dos' });

        expect(first.params).not.toBe(second.params);
        expect(first.fieldErrors).not.toBe(second.fieldErrors);
    });

    it('knows the exported backend codes', () => {
        expect(isApiErrorCode('PLAN_LIMIT_REACHED')).toBe(true);
        expect(isApiErrorCode('NO_EXISTE')).toBe(false);
    });

    it('explains a session 401 as an expired session, in every shape', () => {
        const expired = 'Tu sesión venció. Iniciá sesión de nuevo.';
        const bodies: ApiErrorBody[] = [
            problem({ code: 'UNAUTHENTICATED', status: 401, detail: 'Token inválido' }),
            { detail: 'Token invalido o expirado' },
            {},
        ];

        for (const body of bodies) {
            expect(resolveApiDetailMessage(body, 401, 'Fallback del formulario')).toBe(expired);
        }
    });

    it('keeps the message of a 401 with its own code', () => {
        const body = problem({
            code: 'RECENT_LOGIN_REQUIRED',
            status: 401,
            detail: 'Por seguridad, volvé a iniciar sesión para reactivar tu cuenta.',
        });

        expect(resolveApiDetailMessage(body, 401)).toBe(
            'Por seguridad, volvé a iniciar sesión para reactivar tu cuenta.'
        );
    });
});

describe('toApiDomainError with Problem Details', () => {
    it.each([
        ['PLAN_LIMIT_REACHED', 409, 'PLAN_LIMIT_REACHED'],
        ['PLAN_FEATURE_NOT_AVAILABLE', 403, 'FEATURE_NOT_INCLUDED'],
        ['IMAGE_CONTENT_REJECTED', 422, 'IMAGE_CONTENT_REJECTED'],
        ['TYC_ACCEPTANCE_REQUIRED', 403, 'TYC_ACCEPTANCE_REQUIRED'],
        ['TYC_NOT_CONFIGURED', 503, 'TYC_NOT_CONFIGURED'],
        ['EMAIL_NOT_VERIFIED', 403, 'EMAIL_NOT_VERIFIED'],
        ['USER_INACTIVE', 409, 'USER_INACTIVE'],
        ['RECENT_LOGIN_REQUIRED', 401, 'UNAUTHENTICATED'],
        ['NOT_FOUND', 404, 'NOT_FOUND'],
        ['VALIDATION_ERROR', 422, 'VALIDATION_ERROR'],
        ['RATE_LIMITED', 429, 'RATE_LIMITED'],
        ['MAINTENANCE', 503, 'UNKNOWN'],
    ] as const)('maps %s (%s) to the %s category', (apiCode, status, category) => {
        const mapped = toApiDomainError(httpError(problem({ code: apiCode, status })));

        expect(mapped.code).toBe(category);
        expect(mapped.apiCode).toBe(apiCode);
        expect(mapped.status).toBe(status);
    });

    it('categorizes an unknown code by its status', () => {
        expect(toApiDomainError(httpError(problem({ code: 'ALGO_NUEVO', status: 409 }))).code).toBe(
            'CONFLICT'
        );
    });

    it('keeps the text fallbacks for errors that only got the generic code', () => {
        const limit = httpError(
            problem({ code: 'CONFLICT', status: 409, detail: 'Se alcanzo el limite de tu plan' })
        );
        const feature = httpError(
            problem({
                code: 'FORBIDDEN',
                status: 403,
                detail: 'Esta funcionalidad no esta disponible en tu plan',
            })
        );

        expect(toApiDomainError(limit).code).toBe('PLAN_LIMIT_REACHED');
        expect(toApiDomainError(feature).code).toBe('FEATURE_NOT_INCLUDED');
    });

    it('does not read plan errors from the text of a specific code', () => {
        const error = httpError(
            problem({ code: 'CARD_INACTIVE', status: 409, detail: 'Superaste el limite de tarjetas.' })
        );

        expect(toApiDomainError(error).code).toBe('CARD_INACTIVE');
    });

    it('carries params, request id and field errors', () => {
        const mapped = toApiDomainError(
            httpError(
                problem({
                    code: 'VALIDATION_ERROR',
                    status: 422,
                    errors: [
                        { campo: 'usuario.usu_dni', code: 'VALIDATION_ERROR', detail: 'Falta completar el DNI.' },
                        { campo: 'usuario.usu_dni', code: 'VALIDATION_ERROR', detail: 'Otro motivo.' },
                    ],
                    params: { minimo: 1 },
                })
            )
        );

        expect(mapped.params).toEqual({ minimo: 1 });
        expect(mapped.requestId).toBe('a1b2c3d4e5f6');
        expect(mapped.fieldErrors).toEqual({
            fieldErrors: { 'usuario.usu_dni': ['Falta completar el DNI.', 'Otro motivo.'] },
        });
    });

    it('does not open the plan modal for a typed unverified email', () => {
        const error = httpError(problem({ code: 'EMAIL_NOT_VERIFIED', status: 403 }));

        expect(resolvePlanUpgradeRequiredPrompt(error, 'cupon_promocion')).toBeNull();
    });
});

describe('server action results with Problem Details', () => {
    it('keeps the backend code, params and request id across the action boundary', async () => {
        const result = await toActionResult(async () => {
            throw httpError(
                problem({
                    code: 'PLAN_LIMIT_REACHED',
                    status: 409,
                    params: { limite_codigo: 'cupones_puntos_activos_max' },
                })
            );
        });

        expect(result.ok).toBe(false);
        expect(JSON.parse(JSON.stringify(result))).toEqual(result);

        let restored: unknown;
        try {
            unwrapActionResult(result);
        } catch (error) {
            restored = error;
        }
        expect(restored).toMatchObject({
            code: 'PLAN_LIMIT_REACHED',
            apiCode: 'PLAN_LIMIT_REACHED',
            params: { limite_codigo: 'cupones_puntos_activos_max' },
            requestId: 'a1b2c3d4e5f6',
            status: 409,
        });
    });
});
