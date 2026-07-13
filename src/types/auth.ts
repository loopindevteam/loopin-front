import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';

/** Rol de aplicación (API / sesión) */
export type AuthRole = 'cliente' | 'encargado' | 'operativo' | 'admin';

/** Usuario devuelto por `GET /usuarios/ver_perfil` */
export interface AuthUsuario {
    usu_id: string;
    usu_activo: number;
    usu_username: string;
    usu_mail: string;
    usu_cel: string;
    usu_fecha_alta: string;
    usu_fecha_baja: string;
    usu_fecha_ultimo_login: string;
    usu_login_count: number;
    usu_dni: string;
    usu_loc_id: number;
    tip_id: number;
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
    cli_nom: string;
    cli_ape: string;
    cli_fec_nac: string;
    loc_nom?: string;
};

export function toAuthProfileDisplay(profile: AuthUserProfile | null | undefined): AuthProfileDisplay | null {
    if (!profile?.usuario) return null;
    const { usuario, cliente } = profile;
    return {
        ...usuario,
        cli_nom: cliente?.cli_nom ?? "",
        cli_ape: cliente?.cli_ape ?? "",
        cli_fec_nac: cliente?.cli_fec_nac ?? "",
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
