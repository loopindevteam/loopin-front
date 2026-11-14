"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import FilterCategory from "@/components/FilterCategory";
import HeroLayout from "@/components/layouts/HeroLayout";
import MobileLayout from "@/components/layouts/MobileLayout";
import ProductsContainer from "@/components/ProductsContainer";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import ComercioStickyHeader from "@/components/ComercioStickyHeader";
import ComercioActiveCouponsSection from "@/components/features/coupons/ComercioActiveCouponsSection";
import { OsmMapEmbed, buildGoogleMapsSearchUrl } from "@/components/OsmMapEmbed";
import { CommerceLogo } from "@/components/ui/CommerceLogo";
import { Heart, MapPin, Star } from "lucide-react";
import { useSucursalesCliente } from "@/hooks/useSucursales";
import { useTarjetas } from "@/hooks/useTarjetas";
import type { Sucursal } from "@/types/sucursal";
import { buildCommerceBrandStyle } from "@/lib/business/brand";
import { useRestaurantStore } from "@/stores/useRestaurantStore";
import { useModalStore } from "@/stores/useModalStore";
import ModalConfirmation from "@/components/modals/ModalConfirmation";
import ModalAgregarRestBody from "@/components/modals/templates/BodyAgregarRestaurante";
import { shortenDisplayName } from "@/utils/formatShortAddress";
import { consumeJustJoinedCommerce } from "@/lib/client/justJoinedCommerce";

interface ComercioDetailPageClientProps {
    sucursal: Sucursal;
}

export default function ComercioDetailPageClient({ sucursal }: ComercioDetailPageClientProps) {
    const { isAdherida } = useSucursalesCliente();
    const [highlightProductId, setHighlightProductId] = useState<number | null>(null);

    // Lee y borra sincrónicamente (idempotente aunque este efecto corra más
    // de una vez, p. ej. por Strict Mode) — evita depender de un query param
    // que se "limpia" con un router.replace, que en esta página (server
    // component) puede disparar el efecto varias veces antes de asentarse.
    useEffect(() => {
        const payload = consumeJustJoinedCommerce();
        if (!payload || payload.sucNom !== sucursal.suc_nom) return;
        toast.success(`¡Felicidades! Ahora sos parte de ${sucursal.suc_nom}`);
        setHighlightProductId(payload.proId ?? null);
    }, [sucursal.suc_nom]);

    const { getTarjetaBySucursal } = useTarjetas();
    const setIdRestaurantSelected = useRestaurantStore((state) => state.setIdRestaurantSelected);
    const openModal = useModalStore((state) => state.openModal);
    const modalType = useModalStore((state) => state.modalType);

    const tarjetaActual = getTarjetaBySucursal(sucursal.suc_id, sucursal.neg_id);
    const restauranteIsAdherido = isAdherida(sucursal.suc_id, sucursal.neg_id);
    const brandStyle = buildCommerceBrandStyle(sucursal.suc_color);
    const shortAddress = shortenDisplayName(sucursal.suc_dir) || sucursal.suc_dir;
    const mapsSearchHref = buildGoogleMapsSearchUrl(shortAddress);
    const puntos = tarjetaActual?.tar_puntos_disponibles ?? 0;

    /** Solo adhesión: no hay endpoint de cliente para darse de baja. */
    const handleAdherirme = () => {
        if (restauranteIsAdherido) return;
        setIdRestaurantSelected(sucursal.suc_id, sucursal.neg_id, sucursal.suc_nom);
        openModal("addRest");
    };

    return (
        <div style={brandStyle}>
            <div className="md:hidden">
                <HeroLayout background="var(--commerce-gradient)">
                    <div className="flex w-full items-center justify-between gap-2">
                        <BackButton />
                        <div className="flex items-center gap-1.5">
                            <span
                                data-hero-collapse
                                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-black/25 px-3 py-1.5 text-sm font-bold text-white"
                                aria-label={`${puntos} puntos`}
                            >
                                {/* eslint-disable-next-line no-restricted-syntax -- amarillo de la estrella de puntos sobre el hero; no hay token amarillo (el más cercano, data-gold, es marrón) */}
                                <Star className="size-4 shrink-0 fill-[#FFCF5C] text-[#FFCF5C]" />
                                <span className="tabular-nums">
                                    {puntos.toLocaleString("es-AR")}
                                </span>
                            </span>
                            {restauranteIsAdherido ? (
                                <span
                                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-black/25 text-red-300"
                                    aria-label="Adherido"
                                >
                                    <Heart className="size-4 fill-current" aria-hidden />
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleAdherirme}
                                    aria-label="Quiero adherirme"
                                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-black/25 text-white transition-colors"
                                >
                                    <Heart className="size-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex w-full items-center gap-3">
                        <CommerceLogo
                            src={sucursal.suc_url_foto}
                            name={sucursal.suc_nom}
                            size={44}
                            shape="circle"
                            className="border-white/40"
                        />
                        <div className="min-w-0 flex-1">
                            <p
                                data-hero-expand
                                className="truncate text-xs text-white/75"
                            >
                                {sucursal.rub_nom ?? "Comercio"}
                            </p>
                            <h1 className="truncate text-lg font-semibold text-white">
                                {sucursal.suc_nom}
                            </h1>
                        </div>
                    </div>

                    <div data-hero-expand className="w-full">
                        <p className="flex items-center justify-center gap-2.5 text-4xl font-bold tracking-tight text-white drop-shadow-sm">
                            {/* eslint-disable-next-line no-restricted-syntax -- amarillo de la estrella de puntos sobre el hero; no hay token amarillo (el más cercano, data-gold, es marrón) */}
                            <Star className="size-8 shrink-0 fill-[#FFCF5C] text-[#FFCF5C]" />
                            <span className="tabular-nums">
                                {puntos.toLocaleString("es-AR")}
                            </span>
                            <span className="text-lg font-semibold text-white/80">
                                pts
                            </span>
                        </p>
                    </div>
                </HeroLayout>
            </div>

            <ComercioStickyHeader
                logoUrl={sucursal.suc_url_foto}
                nombre={sucursal.suc_nom}
                puntos={puntos}
            />

            <MobileLayout className="md:pt-20">
                <div className="mb-1 hidden items-center justify-between gap-3 md:flex">
                    <BackButton />
                    {restauranteIsAdherido ? (
                        <span
                            className="rounded-lg border border-red-200 bg-red-50 p-2"
                            aria-label="Adherido"
                        >
                            <Heart size={20} className="fill-current text-red-500" aria-hidden />
                        </span>
                    ) : (
                        <button
                            type="button"
                            onClick={handleAdherirme}
                            aria-label="Quiero adherirme"
                            className="rounded-lg border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-2 transition-colors hover:bg-[var(--lp-color-surface-subtle)]"
                        >
                            <Heart size={20} className="text-[var(--lp-color-text-secondary)]" />
                        </button>
                    )}
                </div>

                <Section title="Ubicación">
                    <div className="w-full max-w-md space-y-2">
                        <OsmMapEmbed
                            address={shortAddress}
                            title={sucursal.suc_nom}
                            className="h-56 w-full overflow-hidden rounded-xl shadow-md md:h-64"
                        />

                        <a
                            href={mapsSearchHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-[var(--lp-color-text-secondary)] transition-colors hover:text-[var(--lp-color-action-primary)] hover:underline"
                        >
                            <MapPin size={16} className="shrink-0" />
                            <p className="text-sm">{shortAddress}</p>
                        </a>
                    </div>
                </Section>

                <ComercioActiveCouponsSection
                    negocioId={Number(sucursal.neg_id)}
                    sucursalId={Number(sucursal.suc_id)}
                    comercioNombre={sucursal.suc_nom}
                />

                <Section title="Productos">
                    <FilterCategory />
                </Section>

                <Section>
                    <ProductsContainer
                        negocioId={Number(sucursal.neg_id)}
                        sucursalId={Number(sucursal.suc_id)}
                        highlightProductId={highlightProductId}
                    />
                </Section>
            </MobileLayout>

            <ModalConfirmation>
                {(handleClose) => {
                    if (modalType === "addRest") {
                        return <ModalAgregarRestBody handleClose={handleClose} />;
                    }
                    return null;
                }}
            </ModalConfirmation>
        </div>
    );
}
