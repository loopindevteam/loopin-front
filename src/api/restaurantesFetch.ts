import { logger } from "@/utils/logger";
import { ApiHttpError, resolveApiDetailMessage } from "@/types/api-error";
import type { ComercioEncargadoResponse } from "@/types/sucursal";

const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;

export const getComecioByEncargado = async (token: string): Promise<ComercioEncargadoResponse> => {
    try {
        const response = await fetch(`${URI_API}/encargado_sucursal/sucursal`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            // Un error de un proxy puede venir en HTML: se explica por el status.
            const data = await response.json().catch(() => undefined);
            throw new ApiHttpError(
                resolveApiDetailMessage(data ?? {}, response.status),
                response.status,
                data,
                response
            );
        }

        return await response.json();
    } catch (error: unknown) {
        logger.error("Error al obtener comercio del encargado", error, { category: "api" });
        throw error;
    }
};
