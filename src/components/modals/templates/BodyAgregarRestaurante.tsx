import { useState } from "react";
import { PlusCircle } from "lucide-react";
import { useRestaurantStore } from "@/stores/useRestaurantStore";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import toast from "react-hot-toast";
import { useTarjetas } from "@/hooks/useTarjetas";
import { useSucursalesCliente } from "@/hooks/useSucursales";
import { logger } from "@/utils/logger";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

interface Props {
    handleClose: () => void;
}

export default function ModalAgregarRestBody({ handleClose }: Props) {
    const [loading, setLoading] = useState(false);

    const { createTarjeta, getTarjetaBySucursal } = useTarjetas();
    const { refresh: refreshSucursalesCliente } = useSucursalesCliente();

    const idRestaurantSelected = useRestaurantStore((state) => state.idRestaurantSelected);
    const clearIdRestaurantSelected = useRestaurantStore(
        (state) => state.clearIdRestaurantSelected
    );

    const sucId = idRestaurantSelected?.suc_id;
    const negId = idRestaurantSelected?.neg_id;

    const tarjetaExistente =
        sucId && negId ? getTarjetaBySucursal(sucId, negId) : null;

    const handleConfirm = async () => {
        if (!sucId || !negId) {
            toast.error("Faltan datos para agregar el negocio");
            return;
        }

        if (tarjetaExistente) {
            toast.error("Este negocio ya está agregado a tu cuenta");
            return;
        }

        setLoading(true);

        try {
            await createTarjeta(+sucId, +negId);
            await refreshSucursalesCliente();
            toast.success("Comercio agregado con éxito");
        } catch (error) {
            logger.error("Error al agregar negocio", error, { category: "api" });
            toast.error("Hubo un error al agregar el negocio");
        } finally {
            setLoading(false);
            clearIdRestaurantSelected();
            handleClose();
        }
    };

    const handleCancel = () => {
        if (loading) return;
        clearIdRestaurantSelected();
        handleClose();
    };

    return (
        <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex size-12 items-center justify-center rounded-full border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)]">
                <PlusCircle className="size-6 text-[var(--lp-color-action-primary)]" />
            </div>
            <h2 className="text-xl font-semibold text-[var(--lp-color-text)]">
                ¿Agregar negocio?
            </h2>

            {sucId && negId ? (
                <p className="text-sm text-[var(--lp-color-text-secondary)]">
                    ¿Estás seguro de que querés agregar este negocio a tu cuenta?
                </p>
            ) : null}

            {tarjetaExistente ? (
                <p className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] p-2 text-sm text-[var(--lp-color-danger)]">
                    Este negocio ya está en tu cuenta
                </p>
            ) : null}

            <div className="mx-auto flex w-full flex-row items-stretch gap-3 pt-2">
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
                    className={cn(panelToolbarBtnClass("primary"), "min-h-11 flex-1")}
                    onClick={() => void handleConfirm()}
                    disabled={loading || !!tarjetaExistente}
                >
                    {loading ? <SpinnerLoader /> : tarjetaExistente ? "Ya agregado" : "Agregar"}
                </button>
            </div>
        </div>
    );
}
