import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { useRestaurantStore } from "@/stores/useRestaurantStore";
import { useTarjetaStore } from "@/stores/useTarjetasStore";
import { deleteTarjetaByUser } from "@/api/tarjetasFetch";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import toast from "react-hot-toast";
import { useUserProfile } from "@/hooks/userProfile";
import { logger } from "@/utils/logger";
import { getErrorMessage } from "@/types/api-error";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

interface Props {
    handleClose: () => void;
}

export default function ModalConfirmationBody({ handleClose }: Props) {
    const [loading, setLoading] = useState(false);

    const clearIdRestaurantDelete = useRestaurantStore(
        (state) => state.clearIdRestaurantSelected
    );
    const idRestaurante = useRestaurantStore((state) => state.idRestaurantSelected);
    const tarjetas = useTarjetaStore((state) => state.tarjetas);
    const actualizarTarjetas = useTarjetaStore((state) => state.fetchTarjetasByCliente);
    const { clienteId } = useUserProfile();

    const handleConfirm = async () => {
        if (!clienteId || !idRestaurante) {
            toast.error("No pudimos identificar el comercio. Recargá la página y volvé a intentar.");
            return null;
        }

        const tarjetaAEliminar = tarjetas.find((t) => +t.suc_id === +idRestaurante);

        setLoading(true);
        try {
            if (!tarjetaAEliminar) {
                toast.error("No encontramos tu credencial en este comercio. Recargá la página y volvé a intentar.");
                setLoading(false);
                return;
            }
            await deleteTarjetaByUser(tarjetaAEliminar.tar_id);
            await actualizarTarjetas(+clienteId);
            toast.success("Negocio eliminado");
            handleClose();
        } catch (error) {
            logger.error("Error al eliminar restaurante", error, { category: "api" });
            toast.error(
                getErrorMessage(error, "No pudimos quitar el comercio. Intentá de nuevo en unos minutos.")
            );
            setLoading(false);
        } finally {
            setLoading(false);
            handleClose();
        }
    };

    const handleCancel = () => {
        if (loading) return;
        clearIdRestaurantDelete();
        handleClose();
    };

    return (
        <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex size-12 items-center justify-center rounded-full border border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)]">
                <AlertCircle className="size-6 text-[var(--lp-color-danger)]" />
            </div>
            <h2 className="text-xl font-semibold text-[var(--lp-color-text)]">
                ¿Eliminar negocio?
            </h2>
            <p className="text-sm text-[var(--lp-color-text-secondary)]">
                ¿Estás seguro de que querés eliminar este negocio?
                <br />
                Esta acción eliminará todos tus puntos y no se puede deshacer.
            </p>
            <div className="flex w-full gap-3 pt-2">
                <button
                    type="button"
                    className={cn(panelToolbarBtnClass("quiet"), "min-h-11 flex-1")}
                    onClick={handleCancel}
                    disabled={loading}
                >
                    Cancelar
                </button>
                <button
                    type="button"
                    className={cn(
                        "inline-flex h-9 min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--lp-radius-md)] border border-transparent bg-[var(--lp-color-danger)] px-3 text-sm font-medium text-white transition-colors hover:bg-[var(--lp-color-danger-strong)] disabled:pointer-events-none disabled:opacity-50 sm:px-4"
                    )}
                    onClick={() => void handleConfirm()}
                    disabled={loading}
                >
                    {loading ? <SpinnerLoader /> : "Eliminar"}
                </button>
            </div>
        </div>
    );
}
