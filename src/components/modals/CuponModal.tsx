"use client";

import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useCodigosStore } from "@/stores/useCodigosStore";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";
import { Check, Copy, RefreshCw, X } from "lucide-react";
import { useProductoStore } from "@/stores/useProductStore";
import SpinnerLoader from "../ui/SpinerLoader";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { logger } from "@/utils/logger";
import ModalShell from "@/components/modals/ModalShell";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";
import toast from "react-hot-toast";

export default function CuponModal() {
    const clearSeleccionados = useCodigosStore((state) => state.clearSeleccionados);
    const producto = useProductoStore((state) => state.producto);
    const router = useRouter();
    const [copied, setCopied] = useState(false);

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
            setCopied(false);
        }
    }, [isCuponModalOpen, producto, codigoResponse]);

    if (!isCuponModalOpen && !isMounted) return null;

    const closeAndClearCuponModal = () => {
        handleClose();
        clearSeleccionados();
        invalidarCodigos();
        hasGeneratedRef.current = false;
        currentProductIdRef.current = null;
        setCopied(false);
    };

    if (loadingGeneracion || (!codigoResponse && !errorGeneracion)) {
        return (
            <ModalShell
                isMounted={isMounted}
                isClosing={isClosing}
                handleClose={closeAndClearCuponModal}
                size="md"
                label="Generando cupón"
                closeOnEscape={false}
            >
                <div className="flex w-full flex-col items-center justify-center gap-4 py-10">
                    <SpinnerLoader
                        size="h-8 w-8"
                        color="text-[var(--lp-color-action-primary)]"
                    />
                    <div className="text-center">
                        <p className="text-base font-semibold text-[var(--lp-color-text)]">
                            Generando cupón…
                        </p>
                        <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                            Estamos descontando tus puntos y creando el código.
                        </p>
                    </div>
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
                <div className="flex flex-col items-center gap-4 py-4 text-center">
                    <div className="flex size-[5.25rem] items-center justify-center rounded-[var(--lp-radius-xl)] bg-[var(--lp-color-danger-surface)]">
                        <X
                            size={54}
                            className="text-[var(--lp-color-danger)]"
                            strokeWidth={1.75}
                            aria-hidden
                        />
                    </div>
                    <div>
                        <h3 className="mb-2 text-xl font-semibold text-[var(--lp-color-text)]">
                            No se pudo generar
                        </h3>
                        <p className="text-sm text-[var(--lp-color-text-secondary)]">
                            {errorGeneracion}
                        </p>
                    </div>
                    <div className="flex w-full flex-col gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                hasGeneratedRef.current = false;
                                void regenerarCodigo();
                            }}
                            className={cn(
                                panelToolbarBtnClass("primary"),
                                "min-h-11 w-full gap-1.5"
                            )}
                        >
                            <RefreshCw size={16} />
                            Reintentar
                        </button>
                        <button
                            type="button"
                            onClick={closeAndClearCuponModal}
                            className={cn(panelToolbarBtnClass("quiet"), "min-h-11 w-full")}
                        >
                            Entendido
                        </button>
                    </div>
                </div>
            </ModalShell>
        );
    }

    const code = codigoResponse!.codigo_cupon;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            toast.success("Código copiado");
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("No se pudo copiar el código");
        }
    };

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={closeAndClearCuponModal}
            size="md"
            label="¡Enhorabuena!"
        >
            <button
                type="button"
                className="absolute right-2 top-2 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] sm:right-3 sm:top-3"
                onClick={closeAndClearCuponModal}
                aria-label="Cerrar"
            >
                <X size={20} />
            </button>

            <div className="flex flex-col items-center gap-5 pt-2 text-center">
                <div className="flex size-[5.25rem] items-center justify-center rounded-[var(--lp-radius-xl)] bg-[var(--lp-color-success-surface)]">
                    <Check
                        size={54}
                        className="text-[var(--lp-color-success)]"
                        strokeWidth={1.75}
                        aria-hidden
                    />
                </div>

                <div className="space-y-2">
                    <h2 className="text-xl font-bold text-[var(--lp-color-text)] sm:text-2xl">
                        ¡Enhorabuena!
                    </h2>
                    <p className="text-sm text-[var(--lp-color-text-secondary)] sm:text-base">
                        Cupón generado con éxito. Presentalo en el comercio para
                        canjearlo.
                    </p>
                    {producto?.pro_nom ? (
                        <p className="text-sm font-medium text-[var(--lp-color-text)]">
                            {producto.pro_nom}
                            {producto.pro_puntos_canje != null
                                ? ` · ${producto.pro_puntos_canje} pts`
                                : null}
                        </p>
                    ) : null}
                </div>

                <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="w-full rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-4 py-3 transition-opacity hover:opacity-90"
                    aria-label={`Copiar código ${code}`}
                >
                    <p className="text-xs font-medium text-[var(--lp-color-text-secondary)]">
                        Código
                    </p>
                    <div className="mt-1 flex items-center justify-center gap-2">
                        <span className="text-xl font-bold tracking-widest text-[var(--lp-color-text)] sm:text-2xl">
                            {code}
                        </span>
                        {copied ? (
                            <Check
                                size={20}
                                className="text-[var(--lp-color-success)]"
                                aria-hidden
                            />
                        ) : (
                            <Copy
                                size={20}
                                className="text-[var(--lp-color-action-primary)]"
                                aria-hidden
                            />
                        )}
                    </div>
                </button>

                <div className="flex w-full flex-col gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            closeAndClearCuponModal();
                            router.push("/cupones");
                        }}
                        className={cn(panelToolbarBtnClass("primary"), "min-h-11 w-full")}
                    >
                        Ver cupones
                    </button>
                    <button
                        type="button"
                        onClick={closeAndClearCuponModal}
                        className={cn(panelToolbarBtnClass("quiet"), "min-h-11 w-full")}
                    >
                        Listo
                    </button>
                </div>
            </div>
        </ModalShell>
    );
}
