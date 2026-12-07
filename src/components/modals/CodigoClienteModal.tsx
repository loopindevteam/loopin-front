"use client";

import { useCallback, useState } from "react";
import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigosStore } from "@/stores/useCodigosStore";
import { X, Calendar, Hash, Copy, Check, Info, Package } from "lucide-react";
import { formatDate } from "@/utils/utils";
import toast from "react-hot-toast";
import ModalShell from "@/components/modals/ModalShell";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

const CLOSE_ANIMATION_MS = 300;

export default function CodigoClienteModal() {
    const codigo = useCodigosStore((state) => state.codigoSeleccionado);
    const clearSeleccionados = useCodigosStore((state) => state.clearSeleccionados);

    const isOpen = useModalStore((state) => state.modalType === "codigoCliente");
    const closeModal = useModalStore((state) => state.closeModal);

    const { isMounted, isClosing, handleClose } = useAnimatedModal(
        isOpen,
        closeModal,
        CLOSE_ANIMATION_MS
    );

    const [copied, setCopied] = useState(false);

    const handleCopyCode = useCallback(async () => {
        if (!codigo?.cod_publico) return;

        try {
            await navigator.clipboard.writeText(codigo.cod_publico);
            setCopied(true);
            toast.success("Código copiado");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("No pudimos copiar el código. Seleccionalo y copialo a mano.");
        }
    }, [codigo?.cod_publico]);

    const shouldRender = codigo && (isOpen || isMounted);
    if (!shouldRender) return null;

    const closeAndClearModal = () => {
        handleClose();
        setTimeout(() => clearSeleccionados(), CLOSE_ANIMATION_MS + 50);
    };

    const fechaEmision = codigo.cod_fecha_emision
        ? formatDate(codigo.cod_fecha_emision)
        : null;
    const fechaCanjeRaw = codigo.can_fecha_canje ?? codigo.cod_fecha_canje;
    const fechaCanje =
        fechaCanjeRaw && String(fechaCanjeRaw).trim()
            ? formatDate(String(fechaCanjeRaw))
            : null;

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={closeAndClearModal}
            size="md"
            label="Código de cupón"
        >
            <button
                type="button"
                className="absolute right-2 top-2 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] sm:right-3 sm:top-3"
                onClick={closeAndClearModal}
                aria-label="Cerrar"
            >
                <X size={20} />
            </button>

            <div className="flex flex-col gap-5 pt-1">
                <div>
                    <div className="mb-1 flex items-center gap-2">
                        <Package
                            size={14}
                            className="text-[var(--lp-color-action-primary)]"
                        />
                        <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                            Cupón por puntos
                        </p>
                    </div>
                    <h2 className="text-xl font-semibold leading-tight text-[var(--lp-color-text)] sm:text-2xl">
                        {codigo.pro_nom}
                    </h2>
                    {codigo.suc_nom ? (
                        <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                            {codigo.suc_nom}
                        </p>
                    ) : null}
                </div>

                <div className="relative rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-4 py-3">
                    <p className="pr-10 text-center text-2xl font-bold tracking-[0.2em] text-[var(--lp-color-text)] sm:text-3xl">
                        {codigo.cod_publico}
                    </p>
                    <button
                        type="button"
                        onClick={() => void handleCopyCode()}
                        aria-label={copied ? "Código copiado" : "Copiar código"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-[var(--lp-radius-md)] p-2 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface)] hover:text-[var(--lp-color-text)]"
                    >
                        {copied ? (
                            <Check size={20} className="text-[var(--lp-color-success)]" />
                        ) : (
                            <Copy size={20} />
                        )}
                    </button>
                    {copied ? (
                        <p className="mt-1 text-center text-xs font-medium text-[var(--lp-color-success)]">
                            ¡Copiado!
                        </p>
                    ) : null}
                </div>

                <div className="space-y-3 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-4">
                    {fechaEmision ? (
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <Calendar
                                    size={14}
                                    className="text-[var(--lp-color-text-secondary)]"
                                />
                                <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                                    Fecha de emisión
                                </p>
                            </div>
                            <p className="pl-5 text-sm font-semibold text-[var(--lp-color-text)]">
                                {fechaEmision}
                            </p>
                        </div>
                    ) : null}

                    {fechaCanje ? (
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <Calendar
                                    size={14}
                                    className="text-[var(--lp-color-text-secondary)]"
                                />
                                <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                                    Canjeado el
                                </p>
                            </div>
                            <p className="pl-5 text-sm font-semibold text-[var(--lp-color-text)]">
                                {fechaCanje}
                            </p>
                        </div>
                    ) : null}

                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <Hash
                                size={14}
                                className="text-[var(--lp-color-text-secondary)]"
                            />
                            <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                                Puntos
                            </p>
                        </div>
                        <p className="text-sm font-semibold text-[var(--lp-color-text)]">
                            {codigo.pro_puntos_canje} pts
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <Info size={14} className="text-[var(--lp-color-text-secondary)]" />
                        <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                            ¿Cómo canjearlo?
                        </p>
                    </div>
                    <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-3 py-3 text-sm text-[var(--lp-color-text-secondary)]">
                        Presentá este código al encargado o cajero del comercio para
                        canjear tu cupón.
                    </div>
                </div>

                <button
                    type="button"
                    onClick={closeAndClearModal}
                    className={cn(panelToolbarBtnClass("primary"), "min-h-11 w-full")}
                >
                    Cerrar
                </button>
            </div>
        </ModalShell>
    );
}
