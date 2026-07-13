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
    <div className={`space-y-5 transition-all duration-500 delay-300 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
        <div>
            <p className="cupon-modal-section-label mb-3">Vigencia y condiciones</p>

            {benefitError && (
                <p className="mb-3 text-sm text-red-300" role="alert">
                    {benefitError}
                </p>
            )}

            <div className="space-y-5">
                <div>
                    <div className="cupon-modal-datetime">
                        <Input
                            label="Fecha de expiración *"
                            variant="modal"
                            type="datetime-local"
                            className="w-full"
                            {...register("cod_prom_fecha_expiracion")}
                            error={errors.cod_prom_fecha_expiracion?.message}
                        />
                    </div>
                </div>

                <div>
                    <Input
                        label="Usos máximos *"
                        variant="modal"
                        type="number"
                        min="1"
                        max="10000"
                        {...register("cod_prom_uso_max", { valueAsNumber: true })}
                        error={errors.cod_prom_uso_max?.message}
                        placeholder="100"
                        icon={<Users size={16} />}
                    />
                    <p className="cupon-modal-hint-muted mt-1 max-w-none">
                        Veces que el cupón puede usarse.
                    </p>
                </div>

                <div>
                    <div className="mb-3 flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="hasCustomTerms"
                            checked={hasCustomTerms}
                            onChange={(e) => onHasCustomTermsChange(e.target.checked)}
                            className="h-4 w-4 rounded border border-white/40 bg-transparent text-[var(--violet-200)] focus:ring-[var(--violet-200)]"
                        />
                        <label htmlFor="hasCustomTerms" className="text-sm font-medium text-white/95">
                            Términos personalizados
                        </label>
                    </div>

                    {hasCustomTerms && (
                        <>
                            <label htmlFor={termsTextareaId} className="mb-1.5 block text-sm font-medium text-white/95">
                                Términos y condiciones *
                            </label>
                            <textarea
                                id={termsTextareaId}
                                {...register("cod_prom_tyc")}
                                placeholder="Describe los términos y condiciones del cupón..."
                                className="w-full rounded-lg border border-white/30 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 focus:border-white/50 focus:outline-none"
                                rows={4}
                            />
                            {errors.cod_prom_tyc && (
                                <p className="mt-1 text-sm text-red-300">{errors.cod_prom_tyc.message}</p>
                            )}
                        </>
                    )}

                    <p className="cupon-modal-hint-muted mt-1 max-w-none">
                        {hasCustomTerms
                            ? "Texto específico para este cupón."
                            : "Se usarán términos generales por defecto."}
                    </p>
                </div>
            </div>
        </div>
    </div>
);
