import { logger } from "@/utils/logger";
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

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data?.mensaje || data?.message || 'Error al obtener el comercio del encargado');
        }

        return data;
    } catch (error: unknown) {
        logger.error("Error al obtener comercio del encargado", error, { category: "api" });
        throw error;
    }
};
