"use client";

import React from "react";
import { Coins, Calendar, Users, Shuffle } from "lucide-react";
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
                <div className="flex gap-2">
                    <div className="flex-1">
                        <Input
                            label="Código del cupón *"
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
                        className="hover:text-[var(--violet-100)] self-end"
                        disabled={isSubmitting}
                        aria-label="Generar código aleatorio"
                    >
                        <Shuffle size={16} />
                    </Button>
                </div>
                <p className="text-xs text-[var(--violet-300)] mt-1">
                    Solo letras mayúsculas y números. Máximo 20 caracteres.
                </p>
            </div>

            <div>
                <Input
                    label="Cantidad de puntos *"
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

            <div>
                <Input
                    label="Fecha de expiración *"
                    type="datetime-local"
                    {...register("cod_pun_fecha_expiracion")}
                    error={errors.cod_pun_fecha_expiracion?.message}
                    icon={<Calendar size={16} />}
                />
            </div>

            <div>
                <Input
                    label="Usos máximos *"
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
