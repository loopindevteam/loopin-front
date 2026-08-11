import { logger } from "@/utils/logger";
import { getErrorMessage } from "@/types/api-error";
import type { CreateClienteUsuarioPayload, FetchJsonErrorData, FetchJsonResult } from "@/types/usuario";

const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;

export const createUser = async (
    data: CreateClienteUsuarioPayload,
    token: string
): Promise<FetchJsonResult<FetchJsonErrorData>> => {
    try {
        const res = await fetch(`${URI_API}/usuarios/cliente`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });

        const result = await res.json();

        return {
            status: res.status,
            ok: res.ok,
            data: result
        };

    } catch (error: unknown) {
        logger.error("Error al crear usuario", error, { category: "api" });
        return {
            status: 500,
            ok: false,
            data: { error: getErrorMessage(error) }
        };
    }
};

export const getUserProfile = async (token: string) => {
    try {
        const res = await fetch(`${URI_API}/usuarios/ver_perfil`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });

        const result = await res.json();

        return {
            status: res.status,
            ok: res.ok,
            data: result
        };

    } catch (error: unknown) {
        logger.error("Error al obtener perfil", error, { category: "api" });
        return {
            status: 500,
            ok: false,
            data: { error: getErrorMessage(error) }
        };
    }
};

export const validateUser = async (token: string) => {
    try {
        const res = await fetch(`${URI_API}/usuarios/validate`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });

        const result = await res.json();

        return {
            status: res.status,
            ok: res.ok,
            data: result
        };

    } catch (error: unknown) {
        logger.error("Error al validar perfil", error, { category: "api" });
        return {
            status: 500,
            ok: false,
            data: { error: getErrorMessage(error) }
        };
    }
};

export const countLogin = async (token: string) => {
    try {
        const res = await fetch(`${URI_API}/usuarios/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });

        const result = await res.json();

        return {
            status: res.status,
            ok: res.ok,
            data: result
        };

    } catch (error: unknown) {
        logger.error("Error al validar perfil", error, { category: "api" });
        return {
            status: 500,
            ok: false,
            data: { error: getErrorMessage(error) }
        };
    }
};

/** Baja lógica del cliente autenticado. Idempotente. */
export const darDeBajaCliente = async (
    token: string
): Promise<FetchJsonResult<FetchJsonErrorData>> => {
    try {
        const res = await fetch(`${URI_API}/usuarios/cliente`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });

        const result = await res.json();

        return {
            status: res.status,
            ok: res.ok,
            data: result,
        };
    } catch (error: unknown) {
        logger.error("Error al dar de baja cliente", error, { category: "api" });
        return {
            status: 500,
            ok: false,
            data: { error: getErrorMessage(error) },
        };
    }
};
