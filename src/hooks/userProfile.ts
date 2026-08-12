"use client";
import { useAuth } from "@/hooks/useAuth";
import { toAuthProfileDisplay } from "@/types/auth";
import type { AuthClienteProfile, AuthProfileDisplay, AuthUserProfile } from "@/types/auth";
import { formatProfileDate } from "@/utils/imageUrl";

function pickText(...values: Array<string | null | undefined>): string {
    for (const value of values) {
        const trimmed = value?.trim();
        if (trimmed) return trimmed;
    }
    return "";
}

function pickCliId(
    ...values: Array<number | string | null | undefined>
): number | null {
    for (const value of values) {
        if (value === null || value === undefined || value === "") continue;
        const n = typeof value === "number" ? value : Number(String(value).trim());
        if (Number.isFinite(n) && n > 0) return n;
    }
    return null;
}

export const useUserProfile = () => {
    const {
        user,
        userProfile,
        isLoading: authLoading,
        isAuthenticated,
        isLoggingOut,
    } = useAuth();

    const userData: AuthProfileDisplay | null = toAuthProfileDisplay(userProfile);
    const flatUsuario = userProfile?.usuario;

    const isLoading = authLoading || isLoggingOut;
    // Unauth / logout no es un fallo de carga: evita flash de error en Hero al cerrar sesión
    const error = null;

    const nombre = pickText(
        userProfile?.cliente?.cli_nom,
        flatUsuario?.cli_nom,
        userData?.cli_nom
    );
    const apellido = pickText(
        userProfile?.cliente?.cli_ape,
        flatUsuario?.cli_ape,
        userData?.cli_ape
    );
    const fechaNacimiento = pickText(
        userProfile?.cliente?.cli_fec_nac,
        flatUsuario?.cli_fec_nac,
        userData?.cli_fec_nac
    );

    const getNombreCompleto = () => {
        const parts = [nombre, apellido].filter(Boolean);
        if (parts.length > 0) return parts.join(" ");
        return pickText(userData?.usu_username, flatUsuario?.usu_username);
    };

    const getClienteData = (): AuthClienteProfile | null => {
        return userProfile?.cliente ?? null;
    };

    // Id público de cliente (compras). Solo si ver_perfil lo manda — sin fallback a Firebase UID.
    const clienteId = pickCliId(
        userProfile?.cliente?.cli_id,
        flatUsuario?.cli_id,
        userData?.cli_id
    );

    // Firebase UID interno (no mostrar en UI).
    const usuId = pickText(
        userData?.usu_id,
        flatUsuario?.usu_id,
        (userProfile?.cliente as { usu_id?: string } | undefined)?.usu_id,
        user?.uid
    );

    return {
        nombre,
        apellido,
        email: userData?.usu_mail || flatUsuario?.usu_mail || "",
        celular: userData?.usu_cel || flatUsuario?.usu_cel || "",
        dni: userData?.usu_dni || flatUsuario?.usu_dni || "",
        username: userData?.usu_username || flatUsuario?.usu_username || "",
        fechaNacimiento,

        localidadId: userData?.usu_loc_id || flatUsuario?.usu_loc_id || 0,

        /** `cli_id` de ver_perfil; `null` si el back aún no lo envía. */
        clienteId,
        cliId: clienteId,

        nombreCompleto: getNombreCompleto(),
        fechaNacimientoFormateada: formatProfileDate(fechaNacimiento || null),
        usuId,

        isLoading,
        error,

        userData,
        clienteData: getClienteData(),
        fullProfile: userProfile as AuthUserProfile | null,

        isAuthenticated,
    };
};
