"use client";

import { useState } from "react";
import { FrenteCard } from "./FrenteCard"; 
import { DorsoCard } from "./DorsoCard"; 
import { Tarjeta } from "@/types/canje";
import { ClienteCompleto } from "@/types/clienteCompleto";

interface TarjetasProps {
    tarjeta: Tarjeta;
    cliente: ClienteCompleto;
}

export default function CredencialRest({ tarjeta, cliente }: TarjetasProps) {
    const [isFlipping, setIsFlipping] = useState(false);
    const [revealed, setRevealed] = useState(true);

    const { tar_puntos_disponibles, tar_fecha_emision, tar_nro, tar_id } = tarjeta || {};

    if (!tarjeta || !cliente) {
        return (
            <div className="w-full p-4 bg-gray-100 rounded-lg">
                <p className="text-gray-500">Datos de tarjeta incompletos</p>
            </div>
        );
    }

    const toggleRevealed = () => {
        if (isFlipping) return;

        setIsFlipping(true);
        setTimeout(() => {
            setRevealed(!revealed);
            setTimeout(() => {
                setIsFlipping(false);
            }, 300);
        }, 150);
    };

    return (
        <div className="w-full flex flex-col gap-4">
            <h3 className="text-xl font-medium text-[var(--violet)]">
                {tarjeta.suc_nom}
            </h3>

            <div className="w-full perspective-[1000px]">
                <div
                    className={`relative h-64 w-full transition-transform duration-500 mb-4 ${isFlipping ? "scale-[0.95]" : "scale-100"
                        }`}
                >
                    <FrenteCard
                        onToggle={toggleRevealed}
                        isVisible={revealed}
                        isFlipping={isFlipping}
                        clientNombre={cliente.cli_nom}
                        dni={cliente.cli_ape}
                        tarjeta_nro={tar_nro}
                        fechaAlta={tar_fecha_emision}
                        puntos={tar_puntos_disponibles}
                    />

                    <DorsoCard
                        onToggle={toggleRevealed}
                        isVisible={!revealed}
                        isFlipping={isFlipping}
                        tarjetaId={tar_id}
                    />
                </div>
            </div>
        </div>
    );
}