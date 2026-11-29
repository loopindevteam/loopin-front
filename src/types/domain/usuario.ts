export interface CreateClienteUsuarioPayload {
    usuario: {
        usu_username: string;
        usu_cel?: string;
        usu_dni: string;
        usu_loc_id?: number | string;
        tyc_version: string;
    };
    cliente: {
        cli_nom: string;
        cli_ape: string;
        cli_fecha_nac: string;
    };
}

/**
 * Cuerpo JSON típico de error en fetch helpers. `detail` puede ser texto, un
 * objeto tipado (`{ code, mensaje, campo }`) o la lista de un 422; leerlo con
 * `resolveApiDetailMessage`.
 */
export interface FetchJsonErrorData {
    error?: string;
    detail?: unknown;
    mensaje?: string;
    message?: string;
}

export interface FetchJsonResult<T = FetchJsonErrorData> {
    status: number;
    ok: boolean;
    data: T;
}
