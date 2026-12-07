"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useCodigosStore } from "@/stores/useCodigosStore";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";
import { X, Check, AlertTriangle, Copy, RefreshCw } from "lucide-react";
import { useProductoStore } from "@/stores/useProductStore";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import ModalShell from "@/components/modals/ModalShell";
import SpinnerLoader from "../ui/SpinerLoader";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";
import { SIN_TERMINOS } from "@/components/modals/product-form/constants";
import toast from "react-hot-toast";

// Un solo modal con estados internos (confirmar → generando → resultado) en
// vez de dos modales encadenados (antes ConfirmacionCuponModal → CuponModal)
// — paridad de flujo con mobile, que resuelve "canjear producto por puntos"
// en un solo paso. Mismo patrón que ya usa CuponPuntosModal (form → éxito
// dentro del mismo modal).

function hasMeaningfulTerms(tyc: string | null | undefined): boolean {
    const trimmed = tyc?.trim() ?? "";
    return trimmed.length > 0 && trimmed !== SIN_TERMINOS;
}

type Step = "confirm" | "result";

export default function ConfirmacionCuponModal() {
    const router = useRouter();
    const clearSeleccionados = useCodigosStore((state) => state.clearSeleccionados);
    const producto = useProductoStore((state) => state.producto);

    const isConfirmacionModalOpen = useModalStore(
        (state) => state.modalType === "confirmacion-cupon"
    );
    const closeConfirmacionModal = useModalStore((state) => state.closeModal);

    const { isMounted, isClosing, handleClose } = useAnimatedModal(
        isConfirmacionModalOpen,
        closeConfirmacionModal
    );

    const [step, setStep] = useState<Step>("confirm");
    const [copied, setCopied] = useState(false);

    const {
        codigoResponse,
        loading: loadingGeneracion,
        error: errorGeneracion,
        regenerarCodigo,
        invalidarCodigos,
        generarCodigoManual,
        limpiarCodigo,
    } = useCodigoGenerado(producto, "activos", undefined, undefined, false, false);

    const hasGeneratedRef = useRef(false);
    const generarCodigoManualRef = useRef(generarCodigoManual);
    generarCodigoManualRef.current = generarCodigoManual;

    useEffect(() => {
        if (!isConfirmacionModalOpen) {
            setStep("confirm");
            setCopied(false);
            hasGeneratedRef.current = false;
        }
    }, [isConfirmacionModalOpen]);

    useEffect(() => {
        if (step === "result" && producto && !hasGeneratedRef.current && !codigoResponse) {
            hasGeneratedRef.current = true;
            void generarCodigoManualRef.current(producto);
        }
    }, [step, producto, codigoResponse]);

    if (!isConfirmacionModalOpen && !isMounted) return null;

    const closeAndClearModal = () => {
        handleClose();
        clearSeleccionados();
        invalidarCodigos();
        limpiarCodigo();
        hasGeneratedRef.current = false;
        setStep("confirm");
        setCopied(false);
    };

    const showTerms = hasMeaningfulTerms(producto?.pro_tyc);

    if (step === "confirm") {
        return (
            <ModalShell
                isMounted={isMounted}
                isClosing={isClosing}
                handleClose={closeAndClearModal}
                size="md"
                label="Confirmar canje"
            >
                <button
                    type="button"
                    className="absolute right-2 top-2 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] sm:right-3 sm:top-3"
                    onClick={closeAndClearModal}
                    aria-label="Cerrar"
                >
                    <X size={20} />
                </button>

                <div className="flex flex-col gap-4 pt-1">
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--lp-radius-md)] border border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)]">
                            <AlertTriangle
                                size={20}
                                className="text-[var(--lp-color-warning)]"
                            />
                        </div>
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                                Confirmar canje
                            </p>
                            <h2 className="text-lg font-semibold text-[var(--lp-color-text)]">
                                ¿Canjear este producto?
                            </h2>
                        </div>
                    </div>

                    {producto ? (
                        <div className="flex gap-3 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-3">
                            <div className="size-14 shrink-0 overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-color-surface)]">
                                <Image
                                    src={producto.pro_url_foto}
                                    alt={producto.pro_nom}
                                    width={56}
                                    height={56}
                                    sizes={IMAGE_SIZES.modalProductThumb}
                                    className="size-full object-cover"
                                />
                            </div>
                            <div className="flex min-w-0 flex-col items-start justify-center">
                                <h3 className="truncate text-base font-semibold text-[var(--lp-color-text)]">
                                    {producto.pro_nom}
                                </h3>
                                <p className="text-sm text-[var(--lp-color-text-secondary)]">
                                    {producto.suc_nom}
                                </p>
                            </div>
                        </div>
                    ) : null}

                    <p className="text-sm text-[var(--lp-color-text-secondary)]">
                        Se descontarán{" "}
                        <span className="font-semibold text-[var(--lp-color-text)]">
                            {producto?.pro_puntos_canje} puntos
                        </span>{" "}
                        de tu cuenta.
                    </p>

                    {showTerms ? (
                        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] p-3">
                            <div className="flex items-start gap-2">
                                <AlertTriangle
                                    size={15}
                                    className="mt-0.5 shrink-0 text-[var(--lp-color-warning)]"
                                />
                                <div className="text-left">
                                    <p className="mb-1 text-sm font-medium text-[var(--lp-color-text)]">
                                        Términos y condiciones
                                    </p>
                                    <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--lp-color-text-secondary)]">
                                        {producto?.pro_tyc}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    <div className="flex gap-3 pt-1">
                        <button
                            type="button"
                            onClick={closeAndClearModal}
                            className={cn(panelToolbarBtnClass("quiet"), "min-h-11 flex-1")}
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            onClick={() => setStep("result")}
                            className={cn(
                                panelToolbarBtnClass("primary"),
                                "min-h-11 flex-1 gap-1.5"
                            )}
                        >
                            <Check size={16} />
                            Confirmar
                        </button>
                    </div>
                </div>
            </ModalShell>
        );
    }

    // step === "result"
    if (loadingGeneracion || (!codigoResponse && !errorGeneracion)) {
        return (
            <ModalShell
                isMounted={isMounted}
                isClosing={isClosing}
                handleClose={closeAndClearModal}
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
                handleClose={closeAndClearModal}
                size="md"
                label="Error al generar cupón"
            >
                <button
                    type="button"
                    className="absolute right-2 top-2 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] sm:right-3 sm:top-3"
                    onClick={closeAndClearModal}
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
                            onClick={closeAndClearModal}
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
            toast.error("No pudimos copiar el código. Seleccionalo y copialo a mano.");
        }
    };

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={closeAndClearModal}
            size="md"
            label="¡Enhorabuena!"
        >
            <button
                type="button"
                className="absolute right-2 top-2 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] sm:right-3 sm:top-3"
                onClick={closeAndClearModal}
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
                            closeAndClearModal();
                            router.push("/cupones");
                        }}
                        className={cn(panelToolbarBtnClass("primary"), "min-h-11 w-full")}
                    >
                        Ver cupones
                    </button>
                    <button
                        type="button"
                        onClick={closeAndClearModal}
                        className={cn(panelToolbarBtnClass("quiet"), "min-h-11 w-full")}
                    >
                        Listo
                    </button>
                </div>
            </div>
        </ModalShell>
    );
}
