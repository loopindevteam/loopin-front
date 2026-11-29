import { logger } from "@/utils/logger";
import { getErrorMessage, type ApiErrorBody } from "@/types/api-error";
import type { CreateClienteUsuarioPayload, FetchJsonErrorData, FetchJsonResult } from "@/types/usuario";
import {
    throwIfAuthBackendUnavailable,
    toAuthBackendUnavailableError,
} from "@/lib/auth/authBackendError";

const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;

async function parseJsonBody(res: Response): Promise<unknown> {
    try {
        return await res.json();
    } catch {
        return undefined;
    }
}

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

        const result = await parseJsonBody(res);

        return {
            status: res.status,
            ok: res.ok,
            data: (result && typeof result === "object" ? result : {}) as FetchJsonErrorData,
        };

    } catch (error: unknown) {
        logger.error("Error al crear usuario", error, { category: "api" });
        // Sin respuesta del servidor (red caída o timeout): status 0.
        return {
            status: 0,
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

        const result = await parseJsonBody(res);

        return {
            status: res.status,
            ok: res.ok,
            data: result
        };

    } catch (error: unknown) {
        logger.error("Error al obtener perfil", error, { category: "api" });
        return {
            status: 503,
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

        const result = await parseJsonBody(res);
        throwIfAuthBackendUnavailable(
            res.status,
            (result && typeof result === "object" ? result : undefined) as ApiErrorBody | undefined
        );

        return {
            status: res.status,
            ok: res.ok,
            data: result
        };

    } catch (error: unknown) {
        logger.error("Error al validar perfil", error, { category: "api" });
        throw toAuthBackendUnavailableError(error);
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
