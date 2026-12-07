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
 * Cuerpo JSON típico de error en fetch helpers: Problem Details (`code`,
 * `detail`, `errors`...) o la forma anterior, con `detail` de texto, tipado o la
 * lista de un 422. Leerlo con `resolveApiDetailMessage` y `getApiErrorCode`.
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
