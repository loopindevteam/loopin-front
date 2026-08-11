"use client";

import Link from "next/link";
import { buildCommerceBrandStyle } from "@/lib/business/brand";
import { formatPuntosEnteros } from "@/utils/utils";
import { formatCredentialIssuedAt } from "@/lib/credentials/maskCredentialNumber";
import type { Tarjeta } from "@/types/canje";
import type { ClienteCompleto } from "@/types/clienteCompleto";

interface CredencialRestProps {
    tarjeta: Tarjeta;
    cliente: ClienteCompleto;
}

/** Mobile-parity credential card: brand fill, tap → historial. */
export default function CredencialRest({ tarjeta, cliente }: CredencialRestProps) {
    if (!tarjeta || !cliente) {
        return (
            <div className="w-full rounded-lg bg-gray-100 p-4">
                <p className="text-gray-500">Datos de tarjeta incompletos</p>
            </div>
        );
    }

    const brandStyle = buildCommerceBrandStyle(tarjeta.suc_color);
    // /tarjetas/1 no siempre devolvía tar_activa: si falta, tratar como activa.
    const isActive =
        tarjeta.tar_activa === undefined || tarjeta.tar_activa === null
            ? true
            : Number(tarjeta.tar_activa) === 1;
    const pointsLabel = `${formatPuntosEnteros(tarjeta.tar_puntos_disponibles)} pts`;
    const issuedAt = formatCredentialIssuedAt(tarjeta.tar_fecha_emision);

    return (
        <Link
            href={`/perfil/credenciales/${tarjeta.tar_id}`}
            className={`relative block w-full max-w-none overflow-hidden rounded-2xl p-4 shadow-[0_5px_16px_rgba(17,13,40,0.22)] transition-transform active:scale-[0.99] sm:max-w-[280px] sm:rounded-xl sm:p-3.5 md:max-w-[260px] ${
                isActive ? "" : "opacity-60"
            }`}
            style={{
                ...brandStyle,
                background: "var(--commerce-gradient)",
                aspectRatio: "1.62",
            }}
            aria-label={`Credencial de ${tarjeta.suc_nom}, ${pointsLabel}`}
        >
            <span
                aria-hidden
                className="pointer-events-none absolute -top-24 -right-20 size-[220px] rounded-full bg-white/10 sm:size-[160px] sm:-top-16 sm:-right-14"
            />

            <div className="relative z-10 flex h-full flex-col justify-between">
                <div className="flex items-start justify-between gap-2 sm:gap-3">
                    <p className="min-w-0 truncate text-base font-semibold text-white sm:text-sm">
                        {tarjeta.suc_nom || "Comercio adherido"}
                    </p>
                    <span
                        className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-bold tracking-wide sm:px-2.5 sm:py-0.5 sm:text-[10px] ${
                            isActive
                                ? "bg-emerald-500/25 text-emerald-50"
                                : "bg-white/15 text-white/80"
                        }`}
                    >
                        {isActive ? "ACTIVA" : "INACTIVA"}
                    </span>
                </div>

                <p className="text-4xl font-bold tracking-tight text-white sm:text-2xl">
                    {pointsLabel}
                </p>

                {issuedAt ? (
                    <p className="text-right text-[11px] text-white/70 sm:text-[10px]">
                        Alta {issuedAt}
                    </p>
                ) : (
                    <span aria-hidden />
                )}
            </div>
        </Link>
    );
}
