import { useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { useRestaurantStore } from "@/stores/useRestaurantStore";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import toast from "react-hot-toast";
import { useTarjetas } from "@/hooks/useTarjetas";
import { useSucursalesCliente } from "@/hooks/useSucursales";
import { logger } from "@/utils/logger";
import { getErrorMessage } from "@/types/api-error";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";
import { createRestaurantUrl } from "@/data/utils";
import { setJustJoinedCommerce } from "@/lib/client/justJoinedCommerce";

interface Props {
    handleClose: () => void;
}

export default function ModalAgregarRestBody({ handleClose }: Props) {
    const [loading, setLoading] = useState(false);
    const inFlight = useRef(false);
    const router = useRouter();
    const pathname = usePathname();

    const { createTarjeta, getTarjetaBySucursal } = useTarjetas();
    const { refresh: refreshSucursalesCliente } = useSucursalesCliente();

    const idRestaurantSelected = useRestaurantStore((state) => state.idRestaurantSelected);
    const clearIdRestaurantSelected = useRestaurantStore(
        (state) => state.clearIdRestaurantSelected
    );

    const sucId = idRestaurantSelected?.suc_id;
    const negId = idRestaurantSelected?.neg_id;
    const sucNom = idRestaurantSelected?.suc_nom;
    const proId = idRestaurantSelected?.pro_id;

    const tarjetaExistente =
        sucId && negId ? getTarjetaBySucursal(sucId, negId) : null;
    // Tras createTarjeta el query refresca y tarjetaExistente pasa a true
    // con el modal aún abierto; no mostrar ese estado durante el submit.
    const showAlreadyAdded = !!tarjetaExistente && !loading;

    const handleConfirm = async () => {
        if (inFlight.current) return;

        if (!sucId || !negId) {
            toast.error("No pudimos identificar el comercio. Recargá la página y volvé a intentar.");
            return;
        }

        // Ya cubierto en UI (banner + botón disabled); sin toast para no
        // flashar error falso tras el refetch de createTarjeta.
        if (tarjetaExistente) return;

        inFlight.current = true;
        setLoading(true);

        const nameForNav = sucNom?.trim() || "";
        const productForNav = proId;

        try {
            await createTarjeta(+sucId, +negId);
            await refreshSucursalesCliente();
            clearIdRestaurantSelected();
            handleClose();

            if (nameForNav) {
                const destPath = createRestaurantUrl(nameForNav);
                const alreadyOnCommerce = (() => {
                    try {
                        return (
                            decodeURIComponent(pathname).toLowerCase() ===
                            decodeURIComponent(destPath).toLowerCase()
                        );
                    } catch {
                        return pathname.toLowerCase() === destPath.toLowerCase();
                    }
                })();

                if (alreadyOnCommerce) {
                    // Ya en el detalle: el efecto de bienvenida no se re-dispara.
                    toast.success(`¡Felicidades! Ahora sos parte de ${nameForNav}`);
                } else {
                    toast.success(`Listo. Te llevamos a ${nameForNav}…`);
                    setJustJoinedCommerce({
                        sucNom: nameForNav,
                        ...(productForNav != null ? { proId: productForNav } : {}),
                    });
                    router.push(destPath);
                }
            } else {
                toast.success("Comercio agregado con éxito");
            }
        } catch (error) {
            logger.error("Error al agregar negocio", error, { category: "api" });
            toast.error(
                getErrorMessage(error, "No pudimos agregar el comercio. Intentá de nuevo en unos minutos.")
            );
            clearIdRestaurantSelected();
            handleClose();
        } finally {
            inFlight.current = false;
            setLoading(false);
        }
    };

    const handleCancel = () => {
        if (loading || inFlight.current) return;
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

            {showAlreadyAdded ? (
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
                    disabled={loading || showAlreadyAdded}
                >
                    {loading ? <SpinnerLoader /> : showAlreadyAdded ? "Ya agregado" : "Agregar"}
                </button>
            </div>
        </div>
    );
}
