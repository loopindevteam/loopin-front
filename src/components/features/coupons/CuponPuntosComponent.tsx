"use client";
import { useEffect, useRef, useState } from "react";
import { useCanjes } from "@/hooks/useCanjes";
import { useModalStore } from "@/stores/useModalStore";
import Input from "@/components/ui/inputs/Input";
import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import ModalShell from "@/components/modals/ModalShell";
import { X, Gift, CheckCircle, AlertCircle, Award } from "lucide-react";
import type { CanjeResponse } from "@/types/canje";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";
import { getErrorMessage } from "@/types/api-error";
import { serverFieldMessage } from "@/lib/forms/applyServerErrors";

interface CanjeSuccessResponse {
    mensaje: string;
    puntos_asignados: number;
    sucursal: string;
}

const CLOSE_ANIMATION_MS = 300;

/** Códigos legacy: alfanumérico sin guion. */
const LEGACY_CODE_PATTERN = /^[A-Z0-9]{3,40}$/;
/** Códigos nuevos: prefijo de sucursal + guion + nombre (`AAAA-NOMBRE`). */
const PREFIXED_CODE_PATTERN = /^[A-Z0-9]{4}-[A-Z0-9]{3,40}$/;

function normalizePointsCode(code: string) {
    return code.trim().toUpperCase();
}

function validatePointsCode(code: string): { ok: true; code: string } | { ok: false; error: string } {
    const normalized = normalizePointsCode(code);
    if (!normalized) {
        return { ok: false, error: "Por favor ingresa el código del cupón" };
    }
    if (!LEGACY_CODE_PATTERN.test(normalized) && !PREFIXED_CODE_PATTERN.test(normalized)) {
        return { ok: false, error: "Ingresá el código completo tal como figura en tu ticket" };
    }
    return { ok: true, code: normalized };
}

const CuponPuntosModal = () => {
    const [codigo, setCodigo] = useState("");
    const [showSuccess, setShowSuccess] = useState(false);
    const [successData, setSuccessData] = useState<CanjeSuccessResponse | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    /** Motivo del back sobre el código (agotado, vencido, ya canjeado): va debajo del campo. */
    const [codigoError, setCodigoError] = useState("");

    const isModalOpen = useModalStore((state) => state.modalType === "cupon-puntos");
    const closeModal = useModalStore((state) => state.closeModal);

    const closeTimeoutRef = useRef<number | null>(null);

    const { isMounted, isClosing, handleClose } = useAnimatedModal(
        isModalOpen,
        closeModal,
        CLOSE_ANIMATION_MS
    );

    const resetModalState = () => {
        setCodigo("");
        setErrorMessage("");
        setCodigoError("");
        setShowSuccess(false);
        setSuccessData(null);
    };

    useEffect(() => {
        if (isModalOpen && closeTimeoutRef.current) {
            window.clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }

        return () => {
            const pendingClose = closeTimeoutRef.current;
            if (pendingClose != null) {
                window.clearTimeout(pendingClose);
            }
        };
    }, [isModalOpen]);

    const onCloseModal = () => {
        handleClose();
        if (closeTimeoutRef.current) {
            window.clearTimeout(closeTimeoutRef.current);
        }
        closeTimeoutRef.current = window.setTimeout(() => {
            resetModalState();
            closeTimeoutRef.current = null;
        }, CLOSE_ANIMATION_MS + 20);
    };

    const { canjearCodigoPuntos, isCanjeandoPuntos } = useCanjes({
        enabled: true,
        tipoVista: "cliente",
    });

    const handleSubmit = async (e?: React.FormEvent | React.KeyboardEvent) => {
        e?.preventDefault();

        setCodigoError("");
        const validation = validatePointsCode(codigo);
        if (!validation.ok) {
            setErrorMessage(validation.error);
            return;
        }

        try {
            const response = (await canjearCodigoPuntos({
                cod_pun_publico: validation.code,
            })) as CanjeResponse;

            setSuccessData((response.data as CanjeSuccessResponse | undefined) ?? null);
            setShowSuccess(true);
            setErrorMessage("");
        } catch (error: unknown) {
            const fieldMessage = serverFieldMessage(error, { cod_pun_publico: "codigo" });
            if (fieldMessage) {
                setCodigoError(fieldMessage);
                setErrorMessage("");
            } else {
                setErrorMessage(
                    getErrorMessage(error, "No pudimos canjear el cupón. Intentá de nuevo.")
                );
            }
            setShowSuccess(false);
        }
    };

    if (!isModalOpen && !isMounted) return null;

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={onCloseModal}
            size="md"
            label="Ingresar código de puntos"
        >
            <button
                type="button"
                className="absolute right-2 top-2 rounded-[var(--lp-radius-md)] p-1.5 text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] sm:right-3 sm:top-3"
                onClick={onCloseModal}
                aria-label="Cerrar"
            >
                <X size={20} />
            </button>

            <div className="mx-auto flex w-full flex-col items-center gap-4 pt-1 sm:gap-5">
                <div className="text-center">
                    <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] sm:mb-4 sm:size-14">
                        <Gift className="size-6 text-[var(--lp-color-action-primary)] sm:size-7" />
                    </div>
                    <h2 className="mb-1.5 text-lg font-semibold text-[var(--lp-color-text)] sm:mb-2 sm:text-xl">
                        Canjear código de puntos
                    </h2>
                    <p className="text-sm text-[var(--lp-color-text-secondary)] sm:text-base">
                        Ingresa tu código para sumar puntos a tu tarjeta
                    </p>
                </div>

                {!showSuccess ? (
                    <div className="w-full space-y-3 sm:space-y-4">
                        <Input
                            label="Código"
                            placeholder="Ej: PUNTOS123 o A1B2-PUNTOS100"
                            helpText="Ingresá el código completo tal como figura en tu ticket."
                            value={codigo}
                            onChange={(e) => {
                                setCodigo(e.target.value.toUpperCase());
                                setCodigoError("");
                            }}
                            error={
                                codigoError ||
                                (errorMessage && !codigo.trim() ? "Campo requerido" : "")
                            }
                            disabled={isCanjeandoPuntos}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    void handleSubmit(e);
                                }
                            }}
                        />

                        {errorMessage ? (
                            <div className="flex items-center gap-2 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] p-3">
                                <AlertCircle
                                    className="shrink-0 text-[var(--lp-color-danger)]"
                                    size={20}
                                />
                                <p className="text-sm text-[var(--lp-color-danger)]">
                                    {errorMessage}
                                </p>
                            </div>
                        ) : null}

                        <div className="flex w-full flex-row gap-2 pt-2 sm:gap-3 sm:pt-3">
                            <button
                                type="button"
                                onClick={onCloseModal}
                                disabled={isCanjeandoPuntos}
                                className={cn(panelToolbarBtnClass("quiet"), "min-h-11 flex-1")}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={() => void handleSubmit()}
                                disabled={isCanjeandoPuntos || !codigo.trim()}
                                className={cn(panelToolbarBtnClass("primary"), "min-h-11 flex-1")}
                            >
                                {isCanjeandoPuntos ? "Canjeando..." : "Canjear cupón"}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="w-full py-2 text-center sm:py-3">
                        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full border border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] sm:mb-4 sm:size-14">
                            <CheckCircle className="size-7 text-[var(--lp-color-success)] sm:size-8" />
                        </div>
                        <h3 className="mb-1.5 text-base font-semibold text-[var(--lp-color-text)] sm:mb-2 sm:text-lg">
                            ¡Cupón canjeado exitosamente!
                        </h3>
                        <p className="mb-3 text-sm text-[var(--lp-color-text-secondary)] sm:mb-4 sm:text-base">
                            {successData?.mensaje || "Puntos agregados a tu tarjeta"}
                        </p>

                        <div className="space-y-2 text-left sm:space-y-3">
                            {successData?.puntos_asignados ? (
                                <div className="flex items-center justify-center gap-2 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] p-2.5 sm:p-3">
                                    <Award
                                        className="size-5 shrink-0 text-[var(--lp-color-success)]"
                                    />
                                    <span className="text-base font-bold text-[var(--lp-color-success)] sm:text-lg">
                                        +{successData.puntos_asignados} puntos
                                    </span>
                                </div>
                            ) : null}
                            {successData?.sucursal ? (
                                <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-2.5 sm:p-3">
                                    <p className="break-words text-xs text-[var(--lp-color-text)] sm:text-sm">
                                        <span className="font-medium">Sucursal:</span>{" "}
                                        {successData.sucursal}
                                    </p>
                                </div>
                            ) : null}
                            <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-2.5 sm:p-3">
                                <p className="break-all text-xs text-[var(--lp-color-text)] sm:text-sm">
                                    <span className="font-medium">Código:</span> {codigo}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onCloseModal}
                            className={cn(panelToolbarBtnClass("primary"), "mt-4 w-full min-h-11")}
                        >
                            Listo
                        </button>
                    </div>
                )}
            </div>
        </ModalShell>
    );
};

export default CuponPuntosModal;
