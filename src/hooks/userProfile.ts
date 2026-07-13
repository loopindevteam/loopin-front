"use client";
import { useAuth } from "@/hooks/useAuth";
import { toAuthProfileDisplay } from "@/types/auth";
import type { AuthClienteProfile, AuthProfileDisplay, AuthUserProfile } from "@/types/auth";
import { formatProfileDate } from "@/utils/imageUrl";

export const useUserProfile = () => {
    const {
        userProfile,
        isLoading: authLoading,
        isAuthenticated,
    } = useAuth();

    const userData: AuthProfileDisplay | null = toAuthProfileDisplay(userProfile);

    const isLoading = authLoading;
    const error = !isAuthenticated && !authLoading ? "Usuario no autenticado" : null;

    const getNombreCompleto = () => {
        const nombre = userProfile?.cliente?.cli_nom || userData?.cli_nom;
        const apellido = userProfile?.cliente?.cli_ape || userData?.cli_ape;
        const parts = [nombre?.trim(), apellido?.trim()].filter(Boolean) as string[];
        if (parts.length > 0) {
            return parts.join(" ");
        }
        return userData?.usu_username?.trim() || "";
    };

    const getClienteData = (): AuthClienteProfile | null => {
        return userProfile?.cliente ?? null;
    };

    return {
        nombre: userProfile?.cliente?.cli_nom || userData?.cli_nom || "",
        apellido: userProfile?.cliente?.cli_ape || userData?.cli_ape || "",
        email: userData?.usu_mail || "",
        celular: userData?.usu_cel || "",
        dni: userData?.usu_dni || "",
        username: userData?.usu_username || "",
        fechaNacimiento: userProfile?.cliente?.cli_fec_nac || userData?.cli_fec_nac || "",

        localidadId: userData?.usu_loc_id || 0,

        clienteId: userProfile?.cliente?.cli_id || 0,

        nombreCompleto: getNombreCompleto(),
        fechaNacimientoFormateada: formatProfileDate(userProfile?.cliente?.cli_fec_nac || userData?.cli_fec_nac || null),

        isLoading,
        error,

        userData,
        clienteData: getClienteData(),
        fullProfile: userProfile as AuthUserProfile | null,

        isAuthenticated,
    };
};
