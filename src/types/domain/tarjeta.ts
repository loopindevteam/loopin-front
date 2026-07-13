export interface Tarjeta {
    tar_id: number;
    suc_id: number;
    neg_id: number;
    usu_id: string;
    cli_id: number;
    tar_nro: string;
    tar_puntos_disponibles: number;
    tar_fecha_emision: string;
    tar_fecha_baja: string | null;
    tar_activa: number;

    "suc.suc_id": number;
    "suc.neg_id": number;
    "suc_nom": string;
    "suc_dir": string;
    "suc_cel": string;
    "suc_url_foto": string;
    "suc_relacion_puntos": number;
    "suc_color": string;
    "suc_activo": number;
    "suc_fecha_alta": string;
    "suc_fecha_baja": string | null;
    "suc_prefix": string;
}

export type TipoCanje = 'cliente' | 'promocion';
