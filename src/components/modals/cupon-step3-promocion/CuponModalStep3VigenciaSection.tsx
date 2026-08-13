"use client";

import React from "react";
import { Users } from "lucide-react";
import Input from "@/components/ui/inputs/Input";
import { FieldErrors, UseFormRegister } from "react-hook-form";

interface FormData {
    cod_prom_fecha_expiracion: string;
    cod_prom_uso_max: number;
    cod_prom_tyc?: string;
}

interface CuponModalStep3VigenciaSectionProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
    register: UseFormRegister<FormData>;
    errors: FieldErrors<FormData>;
    benefitError: string | null;
    hasCustomTerms: boolean;
    onHasCustomTermsChange: (checked: boolean) => void;
    termsTextareaId: string;
}

export const CuponModalStep3VigenciaSection: React.FC<CuponModalStep3VigenciaSectionProps> = ({
    isMounted,
    effectiveIsClosing,
    register,
    errors,
    benefitError,
    hasCustomTerms,
    onHasCustomTermsChange,
    termsTextareaId,
}) => (
    <div
        className={`w-full min-w-0 space-y-4 transition-all duration-500 delay-300 ${
            isMounted && !effectiveIsClosing
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-4"
        }`}
    >
        <p className="cupon-modal-section-label">Vigencia y condiciones</p>

        {benefitError ? (
            <p className="text-sm text-[var(--lp-color-danger)]" role="alert">
                {benefitError}
            </p>
        ) : null}

        <div className="cupon-modal-datetime w-full min-w-0 [&>div]:w-full">
            <Input
                label="Fecha de expiración *"
                variant="desktop"
                compact
                type="datetime-local"
                className="w-full"
                {...register("cod_prom_fecha_expiracion")}
                error={errors.cod_prom_fecha_expiracion?.message}
            />
        </div>

        <div className="w-full min-w-0 [&>div]:w-full">
            <Input
                label="Usos máximos *"
                variant="desktop"
                compact
                type="number"
                min="1"
                max="10000"
                {...register("cod_prom_uso_max", { valueAsNumber: true })}
                error={errors.cod_prom_uso_max?.message}
                placeholder="100"
                icon={<Users size={16} />}
            />
            <p className="cupon-modal-hint-muted mt-1.5">
                Veces que el cupón puede usarse.
            </p>
        </div>

        <div className="w-full min-w-0">
            <div className="flex items-center gap-2.5">
                <input
                    type="checkbox"
                    id="hasCustomTerms"
                    checked={hasCustomTerms}
                    onChange={(e) => onHasCustomTermsChange(e.target.checked)}
                    className="h-4 w-4 shrink-0 rounded border border-[var(--lp-color-border)] text-[var(--lp-color-action-primary)] focus:ring-[var(--lp-color-action-primary)]"
                />
                <label
                    htmlFor="hasCustomTerms"
                    className="text-sm font-medium text-[var(--lp-color-text)]"
                >
                    Términos personalizados
                </label>
            </div>

            {hasCustomTerms ? (
                <div className="mt-3 w-full min-w-0">
                    <label
                        htmlFor={termsTextareaId}
                        className="mb-1.5 block text-sm font-medium text-[var(--lp-color-text)]"
                    >
                        Términos y condiciones *
                    </label>
                    <textarea
                        id={termsTextareaId}
                        {...register("cod_prom_tyc")}
                        placeholder="Describe los términos y condiciones del cupón..."
                        className="w-full rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-3 py-2 text-sm text-[var(--lp-color-text)] placeholder:text-[var(--lp-color-text-secondary)] placeholder:opacity-45 focus:border-[var(--lp-color-action-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--lp-color-action-primary)]/20"
                        rows={4}
                    />
                    {errors.cod_prom_tyc ? (
                        <p className="mt-1 text-sm text-[var(--lp-color-danger)]">
                            {errors.cod_prom_tyc.message}
                        </p>
                    ) : null}
                </div>
            ) : null}

            <p className="cupon-modal-hint-muted mt-1.5">
                {hasCustomTerms
                    ? "Texto específico para este cupón."
                    : "Se usarán términos generales por defecto."}
            </p>
        </div>
    </div>
);
