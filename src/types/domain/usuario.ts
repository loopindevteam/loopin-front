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

/** Cuerpo JSON típico de error en fetch helpers */
export interface FetchJsonErrorData {
    error?: string;
    detail?: string;
    message?: string;
}

export interface FetchJsonResult<T = FetchJsonErrorData> {
    status: number;
    ok: boolean;
    data: T;
}
