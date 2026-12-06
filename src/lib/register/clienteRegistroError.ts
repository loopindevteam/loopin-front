import {
    ApiHttpError,
    getApiErrorCode,
    resolveApiDetailMessage,
    type ApiErrorBody,
} from '@/types/api-error';
import { TERMINOS_COPY } from '@/lib/business/terminos/terminosCopy';
import { mapServerFieldErrors, type ServerFieldError } from '@/lib/forms/applyServerErrors';

/** Campos del alta de cliente (paso 2 del registro y onboarding). */
export type ClienteRegistroField =
    | 'dni'
    | 'nombre'
    | 'apellido'
    | 'celular'
    | 'localidad'
    | 'fechaNacimiento';

export type ClienteRegistroFailure =
    /** Datos del formulario para corregir: el usuario sigue en la pantalla. */
    | { kind: 'field'; fields: ServerFieldError<ClienteRegistroField>[]; message: string }
    /** El back no aceptó la sesión (401): hay que volver a iniciar sesión. */
    | { kind: 'session'; message: string }
    /** La cuenta ya terminó el alta antes: hay que iniciar sesión. */
    | { kind: 'already-registered'; message: string }
    /** Los términos cambiaron o no están disponibles: hay que volver a aceptarlos. */
    | { kind: 'terms'; message: string }
    | { kind: 'message'; message: string };

export const CLIENTE_REGISTRO_FALLBACK =
    'No pudimos completar tu registro. Intentá de nuevo en unos minutos.';

/** Campo del back (con o sin `usuario.`/`cliente.`) -> campo del formulario. */
const BACKEND_FIELDS: Record<string, ClienteRegistroField> = {
    usu_dni: 'dni',
    cli_dni: 'dni',
    cli_nom: 'nombre',
    cli_ape: 'apellido',
    usu_cel: 'celular',
    usu_loc_id: 'localidad',
    cli_fecha_nac: 'fechaNacimiento',
};

/** Traduce el rechazo de `POST /usuarios/cliente` en lo que tiene que hacer la pantalla. */
export function classifyClienteRegistroFailure(
    status: number,
    body: ApiErrorBody | null | undefined
): ClienteRegistroFailure {
    const data = body ?? {};
    const code = getApiErrorCode(data);
    const message = resolveApiDetailMessage(data, status, CLIENTE_REGISTRO_FALLBACK);

    if (status === 401) return { kind: 'session', message };

    const fields = mapServerFieldErrors(new ApiHttpError(message, status, data), BACKEND_FIELDS);

    switch (code) {
        case 'DNI_ALREADY_REGISTERED':
            return {
                kind: 'field',
                fields: fields.length > 0 ? fields : [{ field: 'dni', message }],
                message,
            };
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

    if (fields.length > 0) return { kind: 'field', fields, message };

    return { kind: 'message', message };
}
