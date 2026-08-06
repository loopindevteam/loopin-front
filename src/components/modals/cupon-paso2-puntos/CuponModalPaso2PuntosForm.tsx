"use client";

import React from "react";
import { Coins, Users, Shuffle } from "lucide-react";
import Input from "@/components/ui/inputs/Input";
import { FieldErrors, UseFormHandleSubmit, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { PANEL_CONTROL_RADIUS } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

interface FormData {
    cod_pun_publico: string;
    cod_pun_fecha_expiracion: string;
    cod_pun_uso_max: number;
    cod_pun_cant: number;
}

interface CuponModalPaso2PuntosFormProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
    register: UseFormRegister<FormData>;
    errors: FieldErrors<FormData>;
    setValue: UseFormSetValue<FormData>;
    isSubmitting: boolean;
    onGenerateCode: () => void;
    onSubmit: ReturnType<UseFormHandleSubmit<FormData>>;
}

export const CuponModalPaso2PuntosForm: React.FC<CuponModalPaso2PuntosFormProps> = ({
    isMounted,
    effectiveIsClosing,
    register,
    errors,
    setValue,
    isSubmitting,
    onGenerateCode,
    onSubmit,
}) => (
    <div
        className={`shrink-0 transition-opacity duration-300 ${
            isMounted && !effectiveIsClosing ? "opacity-100" : "opacity-0"
        }`}
    >
        <form onSubmit={onSubmit} className="w-full space-y-3">
            <div>
                <label className="mb-1 block text-sm font-medium text-[var(--lp-color-text)]">
                    Código del cupón *
                </label>
                <div className="flex items-stretch gap-2">
                    <div className="min-w-0 flex-1">
                        <Input
                            variant="desktop"
                            compact
                            {...register("cod_pun_publico")}
                            placeholder="PUNTOS2024"
                            error={errors.cod_pun_publico?.message}
                            className="uppercase"
                            maxLength={20}
                            onChange={(e) => {
                                const value = e.target.value.toUpperCase();
                                setValue("cod_pun_publico", value);
                            }}
                        />
                    </div>
                    <button
                        type="button"
                        onClick={onGenerateCode}
                        disabled={isSubmitting}
                        aria-label="Generar código aleatorio"
                        title="Generar código"
                        className={cn(
                            "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 border border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] px-3 text-sm font-semibold text-[var(--lp-color-success)] transition-colors",
                            "hover:bg-[var(--lp-green-100)] disabled:pointer-events-none disabled:opacity-50",
                            PANEL_CONTROL_RADIUS
                        )}
                    >
                        <Shuffle size={18} strokeWidth={2.25} aria-hidden />
                        <span className="hidden sm:inline">Generar</span>
                    </button>
                </div>
                <p className="mt-0.5 text-[11px] text-[var(--lp-color-text-secondary)]">
                    Solo mayúsculas y números · máx. 20
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0">
                    <Input
                        label="Cantidad de puntos *"
                        variant="desktop"
                        compact
                        type="number"
                        min="1"
                        max="100000"
                        {...register("cod_pun_cant", { valueAsNumber: true })}
                        error={errors.cod_pun_cant?.message}
                        placeholder="50"
                        icon={<Coins size={16} />}
                    />
                </div>

                <div className="min-w-0">
                    <Input
                        label="Usos máximos *"
                        variant="desktop"
                        compact
                        type="number"
                        min="1"
                        max="10000"
                        {...register("cod_pun_uso_max", { valueAsNumber: true })}
                        error={errors.cod_pun_uso_max?.message}
                        placeholder="100"
                        icon={<Users size={16} />}
                    />
                </div>
            </div>

            <div className="cupon-modal-datetime">
                <Input
                    label="Fecha de expiración *"
                    variant="desktop"
                    compact
                    type="datetime-local"
                    className="w-full"
                    {...register("cod_pun_fecha_expiracion")}
                    error={errors.cod_pun_fecha_expiracion?.message}
                />
            </div>
        </form>
    </div>
);
