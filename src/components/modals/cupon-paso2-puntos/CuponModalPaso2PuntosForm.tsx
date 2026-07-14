"use client";

import React from "react";
import { Coins, Users, Shuffle } from "lucide-react";
import Input from "@/components/ui/inputs/Input";
import Button from "@/components/ui/buttons/Button";
import { FieldErrors, UseFormHandleSubmit, UseFormRegister, UseFormSetValue } from "react-hook-form";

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
    <div className={`space-y-6 transition-all duration-500 delay-300 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
        <form onSubmit={onSubmit} className="space-y-6">
            <div>
                <label className="mb-2 block text-sm font-light text-[var(--violet-100)]">
                    Código del cupón *
                </label>
                <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                        <Input
                            variant="modal"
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
                    <Button
                        type="button"
                        onClick={onGenerateCode}
                        className="h-[46px] w-[46px] shrink-0 p-0 hover:text-[var(--violet-100)]"
                        disabled={isSubmitting}
                        aria-label="Generar código aleatorio"
                    >
                        <Shuffle size={20} />
                    </Button>
                </div>
                <p className="text-xs text-[var(--violet-300)] mt-1">
                    Solo letras mayúsculas y números. Máximo 20 caracteres.
                </p>
            </div>

            <div>
                <Input
                    label="Cantidad de puntos *"
                    variant="modal"
                    type="number"
                    min="1"
                    max="100000"
                    {...register("cod_pun_cant", { valueAsNumber: true })}
                    error={errors.cod_pun_cant?.message}
                    placeholder="50"
                    icon={<Coins size={16} />}
                />
                <p className="text-xs text-[var(--violet-300)] mt-1">
                    Cantidad de puntos que otorgará cada canje del cupón.
                </p>
            </div>

            <div className="cupon-modal-datetime">
                <Input
                    label="Fecha de expiración *"
                    variant="modal"
                    type="datetime-local"
                    className="w-full"
                    {...register("cod_pun_fecha_expiracion")}
                    error={errors.cod_pun_fecha_expiracion?.message}
                />
            </div>

            <div>
                <Input
                    label="Usos máximos *"
                    variant="modal"
                    type="number"
                    min="1"
                    max="10000"
                    {...register("cod_pun_uso_max", { valueAsNumber: true })}
                    error={errors.cod_pun_uso_max?.message}
                    placeholder="100"
                    icon={<Users size={16} />}
                />
                <p className="text-xs text-[var(--violet-300)] mt-1">
                    Número de veces que el cupón puede ser utilizado.
                </p>
            </div>
        </form>
    </div>
);
