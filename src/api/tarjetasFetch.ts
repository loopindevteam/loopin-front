import { URI_API } from "@/data/utils";
import { logger } from "@/utils/logger";

export const getAllTarjetas = async () => {
    try {
        const response = await fetch(`${URI_API}/tarjetas`);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data?.mensaje || data?.message || "Error al obtener las tarjetas");
        }
        return data.tarjetas;
    } catch (error) {
        logger.error("Error en tarjetasFetch", error, { category: "api" });
        throw error;
    }
};

export const deleteTarjetaByUser = async (idTarjeta: number) => {
    try {
        if (!idTarjeta) {
            throw new Error("Falta el id de la tarjeta para eliminar el negocio");
        }
        const response = await fetch(`${URI_API}/tarjetas/${idTarjeta}`, {
            method: "DELETE",
        });
        const data = await response.json();
        return data;
    } catch (error) {
        logger.error("Error en tarjetasFetch", error, { category: "api" });
        throw error;
    }
};
