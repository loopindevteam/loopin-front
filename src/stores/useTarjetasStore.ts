import { create } from "zustand";
import { getAllTarjetas } from "@/api/tarjetasFetch";
import { Tarjeta } from "@/types/canje";
import { logger } from "@/utils/logger"; 
import { getErrorMessage } from "@/types/api-error";

interface TarjetaStore {
    tarjetas: Tarjeta[];
    loading: boolean;
    error: string | null;
    fetchTarjetasByCliente: (cli_id: number) => Promise<void>;
}

export const useTarjetaStore = create<TarjetaStore>((set) => ({
    tarjetas: [],
    loading: false,
    error: null,

    fetchTarjetasByCliente: async (cli_id: number) => {

        if (!cli_id) return;

        set({ loading: true, error: null });

        try {
            const allTarjetas = await getAllTarjetas();
            const tarjetasFiltradas = allTarjetas?.filter(
                (t: Tarjeta) => t.cli_id === cli_id
            );

            set({
                tarjetas: tarjetasFiltradas,
                loading: false,
                error: null,
            });
        } catch (error) {
            logger.error("Error cargando tarjetas", error, { category: "state" });
            set({
                tarjetas: [],
                loading: false,
                error: getErrorMessage(
                    error,
                    "No pudimos cargar tus credenciales. Intentá de nuevo en unos minutos."
                ),
            });
        }
    },
}));