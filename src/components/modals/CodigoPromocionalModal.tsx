"use client";

import { useCallback, useState } from "react";
import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigoPromocionalStore } from "../../stores/useCodigoPromocionalState";
import { X, Calendar, Clock, Tag, Hash, Copy, Check, Info } from "lucide-react";
import { formatPromoDateLong } from "@/utils/imageUrl";
import toast from "react-hot-toast";
import ModalShell from "@/components/modals/ModalShell";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";
import { SIN_TERMINOS } from "@/components/modals/product-form/constants";

const CLOSE_ANIMATION_MS = 300;

function hasMeaningfulTerms(tyc: string | null | undefined): boolean {
    const trimmed = tyc?.trim() ?? "";
    return trimmed.length > 0 && trimmed !== SIN_TERMINOS;
}

export default function CodigoPromocionalModal() {
    const codigoPromocional = useCodigoPromocionalStore(
        (state) => state.codigoPromocional
    );
    const clearCodigoPromocional = useCodigoPromocionalStore(
        (state) => state.clearCodigoPromocional
    );

    const isCodigoPromocionalModalOpen = useModalStore(
        (state) => state.modalType === "codigoPromocional"
    );
    const closeCodigoPromocionalModal = useModalStore((state) => state.closeModal);

    const { isMounted, isClosing, handleClose } = useAnimatedModal(
        isCodigoPromocionalModalOpen,
        closeCodigoPromocionalModal,
        CLOSE_ANIMATION_MS
    );

    const [copied, setCopied] = useState(false);

    const handleCopyCode = useCallback(async () => {
        if (!codigoPromocional?.cod_prom_publico) return;

        try {
            await navigator.clipboard.writeText(codigoPromocional.cod_prom_publico);
            setCopied(true);
            toast.success("Código copiado");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("No pudimos copiar el código. Seleccionalo y copialo a mano.");
        }
    }, [codigoPromocional?.cod_prom_publico]);

    const shouldRender =
        codigoPromocional && (isCodigoPromocionalModalOpen || isMounted);
    if (!shouldRender) return null;

    const closeAndClearModal = () => {
        handleClose();
        setTimeout(() => clearCodigoPromocional(), CLOSE_ANIMATION_MS + 50);
    };

    const fechaEmision = formatPromoDateLong(codigoPromocional.cod_prom_fecha_emision);
    const fechaExpiracion = formatPromoDateLong(
        codigoPromocional.cod_prom_fecha_expiracion
    );

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={closeAndClearModal}
            size="md"
            label="Código promocional"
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
                        <Tag
                            size={14}
                            className="text-[var(--lp-color-action-primary)]"
                        />
                        <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                            Código promocional
                        </p>
                    </div>
                    <h2 className="text-xl font-semibold leading-tight text-[var(--lp-color-text)] sm:text-2xl">
                        {codigoPromocional.cod_prom_nom}
                    </h2>
                </div>

                <div className="relative rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-4 py-3">
                    <p className="pr-10 text-center text-2xl font-bold tracking-[0.2em] text-[var(--lp-color-text)] sm:text-3xl">
                        {codigoPromocional.cod_prom_publico}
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

                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <Clock
                                size={14}
                                className="text-[var(--lp-color-text-secondary)]"
                            />
                            <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                                Válido hasta
                            </p>
                        </div>
                        <p className="pl-5 text-sm font-semibold text-[var(--lp-color-text)]">
                            {fechaExpiracion}
                        </p>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <Hash
                                size={14}
                                className="text-[var(--lp-color-text-secondary)]"
                            />
                            <p className="text-xs font-medium uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                                Usos máximos
                            </p>
                        </div>
                        <p className="text-sm font-semibold text-[var(--lp-color-text)]">
                            {codigoPromocional.cod_prom_uso_max} personas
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
                        Presentá este código promocional al gerente o cajero para aplicar
                        la promoción.
                    </div>
                </div>

                {hasMeaningfulTerms(codigoPromocional.cod_prom_tyc) ? (
                    <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] px-3 py-2 text-xs text-[var(--lp-color-danger)]">
                        <p className="font-semibold uppercase tracking-wide">
                            Términos y condiciones
                        </p>
                        <p className="mt-1 text-[var(--lp-color-text-secondary)]">
                            {codigoPromocional.cod_prom_tyc}
                        </p>
                    </div>
                ) : null}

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
