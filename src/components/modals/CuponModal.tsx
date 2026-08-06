"use client";

import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useCodigosStore } from "@/stores/useCodigosStore";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";
import { X, RefreshCw, Check, Ticket } from "lucide-react";
import { useProductoStore } from "@/stores/useProductStore";
import SpinnerLoader from "../ui/SpinerLoader";
import { useEffect, useRef } from "react";
import { logger } from "@/utils/logger";
import ModalShell from "@/components/modals/ModalShell";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

export default function CuponModal() {
    const clearSeleccionados = useCodigosStore((state) => state.clearSeleccionados);
    const producto = useProductoStore((state) => state.producto);

    const isCuponModalOpen = useModalStore((state) => state.modalType === "cupon");
    const closeCuponModal = useModalStore((state) => state.closeModal);

    const { isMounted, isClosing, handleClose } = useAnimatedModal(
        isCuponModalOpen,
        closeCuponModal
    );

    const {
        codigoResponse,
        loading: loadingGeneracion,
        error: errorGeneracion,
        regenerarCodigo,
        invalidarCodigos,
        generarCodigoManual,
    } = useCodigoGenerado(producto, "activos", undefined, undefined, false, false);

    const hasGeneratedRef = useRef(false);
    const currentProductIdRef = useRef<number | null>(null);

    const generarCodigoManualRef = useRef(generarCodigoManual);
    generarCodigoManualRef.current = generarCodigoManual;

    useEffect(() => {
        if (isCuponModalOpen && producto) {
            if (currentProductIdRef.current !== producto.pro_id) {
                hasGeneratedRef.current = false;
                currentProductIdRef.current = producto.pro_id;
            }

            if (!hasGeneratedRef.current && !codigoResponse) {
                logger.log("🚀 Generando código manualmente para:", producto.pro_nom);
                hasGeneratedRef.current = true;
                void generarCodigoManualRef.current(producto);
            }
        }

        if (!isCuponModalOpen) {
            hasGeneratedRef.current = false;
            currentProductIdRef.current = null;
        }
    }, [isCuponModalOpen, producto, codigoResponse]);

    if (!isCuponModalOpen && !isMounted) return null;

    const closeAndClearCuponModal = () => {
        handleClose();
        clearSeleccionados();
        invalidarCodigos();
        hasGeneratedRef.current = false;
        currentProductIdRef.current = null;
    };

    if (loadingGeneracion || !codigoResponse) {
        return (
            <ModalShell
                isMounted={isMounted}
                isClosing={isClosing}
                handleClose={closeAndClearCuponModal}
                size="md"
                label="Generando cupón"
            >
                <div className="flex w-full flex-col items-center justify-center gap-3 py-8">
                    <SpinnerLoader />
                    <span className="text-sm text-[var(--lp-color-text-secondary)]">
                        Generando cupón...
                    </span>
                </div>
            </ModalShell>
        );
    }

    if (errorGeneracion) {
        return (
            <ModalShell
                isMounted={isMounted}
                isClosing={isClosing}
                handleClose={closeAndClearCuponModal}
                size="md"
                label="Error al generar cupón"
            >
                <button
                    type="button"
                    className="absolute right-2 top-2 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] sm:right-3 sm:top-3"
                    onClick={closeAndClearCuponModal}
                    aria-label="Cerrar"
                >
                    <X size={20} />
                </button>
                <div className="py-4 text-center">
                    <h3 className="mb-2 text-lg font-semibold text-[var(--lp-color-text)]">
                        Error al generar cupón
                    </h3>
                    <p className="mb-6 text-sm text-[var(--lp-color-text-secondary)]">
                        {errorGeneracion}
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            hasGeneratedRef.current = false;
                            regenerarCodigo();
                        }}
                        className={cn(panelToolbarBtnClass("quiet"), "mx-auto gap-1.5")}
                    >
                        <RefreshCw size={16} />
                        Reintentar
                    </button>
                </div>
            </ModalShell>
        );
    }

    const fechaExpiracion = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
    ).toLocaleDateString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={closeAndClearCuponModal}
            size="md"
            label="Cupón generado"
        >
            <button
                type="button"
                className="absolute right-2 top-2 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] sm:right-3 sm:top-3"
                onClick={closeAndClearCuponModal}
                aria-label="Cerrar"
            >
                <X size={20} />
            </button>

            <div className="flex flex-col gap-4 pt-1">
                <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)]">
                        <Ticket
                            size={20}
                            className="text-[var(--lp-color-action-primary)]"
                        />
                    </div>
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                            Cupón generado
                        </p>
                        <h2 className="text-lg font-semibold text-[var(--lp-color-text)]">
                            {producto?.pro_nom}
                        </h2>
                    </div>
                </div>

                <p className="text-sm text-[var(--lp-color-text-secondary)]">
                    Canje por{" "}
                    <span className="font-semibold text-[var(--lp-color-text)]">
                        {producto?.pro_puntos_canje} puntos
                    </span>
                </p>

                <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-3">
                    <p className="text-xs font-medium text-[var(--lp-color-text-secondary)]">
                        Válido hasta
                    </p>
                    <p className="text-base font-semibold text-[var(--lp-color-text)]">
                        {fechaExpiracion}
                    </p>
                </div>

                <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-4">
                    <p className="mb-1 text-xs font-medium text-[var(--lp-color-text-secondary)]">
                        Código
                    </p>
                    <p className="text-2xl font-bold tracking-widest text-[var(--lp-color-text)] sm:text-3xl">
                        {codigoResponse.codigo_cupon}
                    </p>
                </div>

                <p className="border-t border-[var(--lp-color-border)] pt-3 text-sm text-[var(--lp-color-text-secondary)]">
                    Acércale este código al gerente o cajero para canjear tu cupón.
                </p>

                <button
                    type="button"
                    onClick={closeAndClearCuponModal}
                    className={cn(
                        panelToolbarBtnClass("primary"),
                        "min-h-11 w-full gap-1.5"
                    )}
                >
                    <Check size={16} />
                    Finalizar
                </button>
            </div>
        </ModalShell>
    );
}
