import {
    getApiErrorCode,
    messageForHttpStatus,
    readApiErrorInfo,
    resolveApiDetailMessage,
    type ApiErrorBody,
} from '@/types/api-error';
import { TERMINOS_COPY } from '@/lib/business/terminos/terminosCopy';

/** Campos del alta de cliente (paso 2 del registro y onboarding). */
export type ClienteRegistroField =
    | 'dni'
    | 'nombre'
    | 'apellido'
    | 'celular'
    | 'localidad'
    | 'fechaNacimiento';

export type ClienteRegistroFailure =
    /** Un dato del formulario hay que corregirlo: el usuario sigue en la pantalla. */
    | { kind: 'field'; field: ClienteRegistroField; fieldMessage: string; message: string }
    /** La cuenta ya terminó el alta antes: hay que iniciar sesión. */
    | { kind: 'already-registered'; message: string }
    /** Los términos cambiaron o no están disponibles: hay que volver a aceptarlos. */
    | { kind: 'terms'; message: string }
    | { kind: 'message'; message: string };

export const CLIENTE_REGISTRO_FALLBACK =
    'No pudimos completar tu registro. Intentá de nuevo en unos minutos.';

const BACKEND_FIELDS: Record<string, ClienteRegistroField> = {
    usu_dni: 'dni',
    cli_dni: 'dni',
    cli_nom: 'nombre',
    cli_ape: 'apellido',
    usu_cel: 'celular',
    usu_loc_id: 'localidad',
    cli_fecha_nac: 'fechaNacimiento',
};

/** Primer campo rechazado que corresponde a un dato del formulario. */
function firstFieldIssue(
    body: ApiErrorBody
): { field: ClienteRegistroField; message: string } | null {
    for (const { campo, detail } of readApiErrorInfo(body).fieldErrors) {
        // `usuario.usu_dni` -> `usu_dni`
        const field = BACKEND_FIELDS[campo.split('.').pop() ?? ''];
        if (field) return { field, message: detail };
    }
    return null;
}

/** Traduce el rechazo de `POST /usuarios/cliente` en lo que tiene que hacer la pantalla. */
export function classifyClienteRegistroFailure(
    status: number,
    body: ApiErrorBody | null | undefined
): ClienteRegistroFailure {
    const data = body ?? {};
    const code = getApiErrorCode(data);
    // El 401 genérico del token se explica como sesión vencida.
    const message =
        status === 401 && (code === null || code === 'UNAUTHENTICATED')
            ? messageForHttpStatus(401)
            : resolveApiDetailMessage(data, status, CLIENTE_REGISTRO_FALLBACK);

    switch (code) {
        case 'DNI_ALREADY_REGISTERED':
            return { kind: 'field', field: 'dni', fieldMessage: message, message };
        case 'USER_ALREADY_REGISTERED':
            return { kind: 'already-registered', message };
        case 'TYC_VERSION_OUTDATED':
            return { kind: 'terms', message: TERMINOS_COPY.versionOutdated };
        case 'TYC_ACCEPTANCE_REQUIRED':
            return { kind: 'terms', message: TERMINOS_COPY.acceptanceRequired };
        case 'TYC_NOT_CONFIGURED':
            return { kind: 'terms', message: TERMINOS_COPY.notConfigured };
        default:
            break;
    }

    const issue = firstFieldIssue(data);
    if (issue) {
        return { kind: 'field', field: issue.field, fieldMessage: issue.message, message };
    }

    return { kind: 'message', message };
}
