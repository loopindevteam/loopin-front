import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';

/** Rol de aplicación (API / sesión) */
export type AuthRole = 'cliente' | 'encargado' | 'operativo' | 'admin';

/**
 * Usuario en sesión / `GET /usuarios/ver_perfil`.
 * El endpoint real trae `cli_*` y `loc_nom` planos en `usuario` (sin bloque `cliente`).
 * `cli_id` es el id público de cliente (mismo que compras); puede faltar hasta que back lo agregue.
 */
export interface AuthUsuario {
    usu_id?: string;
    usu_activo?: number;
    usu_username: string;
    usu_mail: string;
    usu_cel?: string;
    usu_fecha_alta?: string;
    usu_fecha_baja?: string;
    usu_fecha_ultimo_login?: string;
    usu_login_count?: number;
    usu_dni?: string;
    usu_loc_id?: number;
    tip_id?: number;
    /** Presentes en la respuesta plana de ver_perfil */
    cli_id?: number | null;
    cli_nom?: string | null;
    cli_ape?: string | null;
    cli_fec_nac?: string | null;
    loc_nom?: string | null;
}

/** Bloque cliente dentro de ver_perfil (cuando la API lo incluye) */
export interface AuthClienteProfile {
    cli_id?: number;
    cli_nom?: string;
    cli_ape?: string;
    cli_dni?: string;
    cli_fec_nac?: string;
    tar_id?: number;
    tar_puntos_disponibles?: number;
}

/** Perfil de sesión (respuesta de ver_perfil) */
export interface AuthUserProfile {
    usuario: AuthUsuario;
    mensaje: string;
    cliente?: AuthClienteProfile;
}

/** Datos persistidos en cookie httpOnly vía /api/auth/session */
export interface AuthCookieData {
    token: string;
    role?: AuthRole;
    profile?: AuthUserProfile;
    isGoogleUser?: boolean;
    userEmail?: string;
    encargadoSetup?: EncargadoSetupStatus;
}

/** Vista unificada usuario + cliente para pantallas de perfil */
export type AuthProfileDisplay = AuthUsuario & {
    cli_id?: number | null;
    cli_nom: string;
    cli_ape: string;
    cli_fec_nac: string;
    loc_nom?: string;
};

export function toAuthProfileDisplay(profile: AuthUserProfile | null | undefined): AuthProfileDisplay | null {
    if (!profile?.usuario) return null;
    const { usuario, cliente } = profile;
    // Preferí bloque `cliente` si existe; si no, campos planos en `usuario` (shape real de ver_perfil).
    return {
        ...usuario,
        cli_id: cliente?.cli_id ?? usuario.cli_id ?? null,
        cli_nom: cliente?.cli_nom ?? usuario.cli_nom ?? "",
        cli_ape: cliente?.cli_ape ?? usuario.cli_ape ?? "",
        cli_fec_nac: cliente?.cli_fec_nac ?? usuario.cli_fec_nac ?? "",
        loc_nom: usuario.loc_nom ?? undefined,
    };
}

function isAuthUserProfile(value: unknown): value is AuthUserProfile {
    if (!value || typeof value !== 'object') return false;
    const v = value as Record<string, unknown>;
    return typeof v.usuario === 'object' && v.usuario !== null;
}

export function parseAuthUserProfile(value: unknown): AuthUserProfile | undefined {
    if (isAuthUserProfile(value)) return value;
    if (typeof value === 'string') {
        try {
            const parsed = JSON.parse(value) as unknown;
            return isAuthUserProfile(parsed) ? parsed : undefined;
        } catch {
            return undefined;
        }
    }
    return undefined;
}
