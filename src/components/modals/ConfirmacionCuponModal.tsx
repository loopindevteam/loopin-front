"use client";

import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useCodigosStore } from "@/stores/useCodigosStore";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";
import { X, Check, AlertTriangle } from "lucide-react";
import { useProductoStore } from "@/stores/useProductStore";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import ModalShell from "@/components/modals/ModalShell";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";
import { SIN_TERMINOS } from "@/components/modals/product-form/constants";

function hasMeaningfulTerms(tyc: string | null | undefined): boolean {
    const trimmed = tyc?.trim() ?? "";
    return trimmed.length > 0 && trimmed !== SIN_TERMINOS;
}

export default function ConfirmacionCuponModal() {
    const clearSeleccionados = useCodigosStore((state) => state.clearSeleccionados);
    const producto = useProductoStore((state) => state.producto);
    const openModal = useModalStore((state) => state.openModal);

    const isConfirmacionModalOpen = useModalStore(
        (state) => state.modalType === "confirmacion-cupon"
    );
    const closeConfirmacionModal = useModalStore((state) => state.closeModal);

    const { isMounted, isClosing, handleClose } = useAnimatedModal(
        isConfirmacionModalOpen,
        closeConfirmacionModal
    );

    const { limpiarCodigo } = useCodigoGenerado(
        null,
        "activos",
        undefined,
        undefined,
        false,
        false
    );

    if (!isConfirmacionModalOpen && !isMounted) return null;

    const closeAndClearModal = () => {
        handleClose();
        clearSeleccionados();
        limpiarCodigo();
    };

    const handleConfirmar = () => {
        closeConfirmacionModal();
        openModal("cupon");
    };

    const showTerms = hasMeaningfulTerms(producto?.pro_tyc);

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
                        onClick={handleConfirmar}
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
