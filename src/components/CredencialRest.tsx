"use client";

import Link from "next/link";
import { Store } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { fixedSizePx } from "@/lib/next-image/imageSizes";
import { getCleanUrl } from "@/data/utils";
import { buildCommerceBrandStyle } from "@/lib/business/brand";
import { formatPuntosEnteros } from "@/utils/utils";
import {
    formatCredentialIssuedAt,
    maskCredentialNumber,
} from "@/lib/credentials/maskCredentialNumber";
import type { Tarjeta } from "@/types/canje";
import type { ClienteCompleto } from "@/types/clienteCompleto";

interface CredencialRestProps {
    tarjeta: Tarjeta;
    cliente: ClienteCompleto;
}

/** Mobile-parity credential card: brand fill, masked number, tap → historial. */
export default function CredencialRest({ tarjeta, cliente }: CredencialRestProps) {
    if (!tarjeta || !cliente) {
        return (
            <div className="w-full rounded-lg bg-gray-100 p-4">
                <p className="text-gray-500">Datos de tarjeta incompletos</p>
            </div>
        );
    }

    const brandStyle = buildCommerceBrandStyle(tarjeta.suc_color);
    const logoUrl = tarjeta.suc_url_foto ? getCleanUrl(tarjeta.suc_url_foto) : "";
    // /tarjetas/1 no siempre devolvía tar_activa: si falta, tratar como activa.
    const isActive =
        tarjeta.tar_activa === undefined || tarjeta.tar_activa === null
            ? true
            : Number(tarjeta.tar_activa) === 1;
    const pointsLabel = `${formatPuntosEnteros(tarjeta.tar_puntos_disponibles)} pts`;
    const holderName =
        [cliente.cli_nom, cliente.cli_ape].filter(Boolean).join(" ").trim() ||
        "Cliente Loopin";
    const issuedAt = formatCredentialIssuedAt(tarjeta.tar_fecha_emision);

    return (
        <Link
            href={`/perfil/credenciales/${tarjeta.tar_id}`}
            className={`relative block w-full overflow-hidden rounded-2xl p-4 shadow-[0_5px_16px_rgba(17,13,40,0.22)] transition-transform active:scale-[0.99] ${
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
                className="pointer-events-none absolute -top-24 -right-20 size-[220px] rounded-full bg-white/10"
            />

            <div className="relative z-10 flex h-full flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1">
                        {logoUrl ? (
                            <SafeImage
                                src={logoUrl}
                                alt=""
                                width={48}
                                height={48}
                                className="size-full object-contain"
                                sizes={fixedSizePx(48)}
                            />
                        ) : (
                            <Store className="size-5 text-[var(--lp-color-action-primary)]" aria-hidden />
                        )}
                    </div>
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${
                            isActive
                                ? "bg-emerald-500/25 text-emerald-50"
                                : "bg-white/15 text-white/80"
                        }`}
                    >
                        {isActive ? "ACTIVA" : "INACTIVA"}
                    </span>
                </div>

                <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-white">
                        {tarjeta.suc_nom || "Comercio adherido"}
                    </p>
                    <p className="text-2xl font-bold text-white">{pointsLabel}</p>
                    {issuedAt ? (
                        <p className="mt-0.5 text-[11px] text-white/70">Alta {issuedAt}</p>
                    ) : null}
                </div>

                <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-medium tracking-wide text-white/70">
                            TITULAR
                        </p>
                        <p className="truncate text-xs font-medium text-white">{holderName}</p>
                    </div>
                    <div className="shrink-0 text-right">
                        <p className="text-[10px] font-medium tracking-wide text-white/70">
                            CREDENCIAL
                        </p>
                        <p className="font-mono text-xs font-medium text-white">
                            {maskCredentialNumber(tarjeta.tar_nro)}
                        </p>
                    </div>
                </div>
            </div>
        </Link>
    );
}
