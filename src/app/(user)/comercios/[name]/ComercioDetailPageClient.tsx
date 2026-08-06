"use client";

import FilterCategory from "@/components/FilterCategory";
import HeroLayout from "@/components/layouts/HeroLayout";
import MobileLayout from "@/components/layouts/MobileLayout";
import ProductsContainer from "@/components/ProductsContainer";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import ComercioStickyHeader from "@/components/ComercioStickyHeader";
import { OsmMapEmbed, buildGoogleMapsSearchUrl } from "@/components/OsmMapEmbed";
import { SafeImage } from "@/components/ui/SafeImage";
import { fixedSizePx } from "@/lib/next-image/imageSizes";
import { getCleanUrl } from "@/data/utils";
import { Heart, MapPin, Star } from "lucide-react";
import { useSucursalesCliente } from "@/hooks/useSucursales";
import { useTarjetas } from "@/hooks/useTarjetas";
import type { Sucursal } from "@/types/sucursal";
import { buildCommerceBrandStyle } from "@/lib/business/brand";
import { useRestaurantStore } from "@/stores/useRestaurantStore";
import { useModalStore } from "@/stores/useModalStore";
import ModalConfirmation from "@/components/modals/ModalConfirmation";
import ModalAgregarRestBody from "@/components/modals/templates/BodyAgregarRestaurante";
import ModalConfirmationBody from "@/components/modals/templates/BodyEliminarRestaurante";

interface ComercioDetailPageClientProps {
    sucursal: Sucursal;
}

export default function ComercioDetailPageClient({ sucursal }: ComercioDetailPageClientProps) {
    const { isAdherida } = useSucursalesCliente();
    const { getTarjetaBySucursal } = useTarjetas();
    const setIdRestaurantSelected = useRestaurantStore((state) => state.setIdRestaurantSelected);
    const openModal = useModalStore((state) => state.openModal);
    const modalType = useModalStore((state) => state.modalType);

    const tarjetaActual = getTarjetaBySucursal(sucursal.suc_id, sucursal.neg_id);
    const restauranteIsAdherido = isAdherida(sucursal.suc_id, sucursal.neg_id);
    const brandStyle = buildCommerceBrandStyle(sucursal.suc_color);
    const mapsSearchHref = buildGoogleMapsSearchUrl(sucursal.suc_dir);
    const puntos = tarjetaActual?.tar_puntos_disponibles ?? 0;
    const logoUrl = getCleanUrl(sucursal.suc_url_foto);

    const handleToggleAdherido = () => {
        setIdRestaurantSelected(sucursal.suc_id, sucursal.neg_id);
        openModal(restauranteIsAdherido ? "confirmDelete" : "addRest");
    };

    return (
        <div style={brandStyle}>
            <div className="md:hidden">
                <HeroLayout background="var(--commerce-gradient)">
                    <div className="flex w-full items-center justify-between gap-2">
                        <BackButton />
                        <div className="flex items-center gap-1.5">
                            <span
                                className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5 text-sm font-semibold text-white"
                                aria-label={`${puntos} puntos`}
                            >
                                <Star className="size-3.5 shrink-0 fill-[#FFCF5C] text-[#FFCF5C]" />
                                {puntos.toLocaleString("es-AR")} pts
                            </span>
                            <button
                                type="button"
                                data-hero-collapse
                                onClick={handleToggleAdherido}
                                aria-label={
                                    restauranteIsAdherido
                                        ? "Quitar favorito"
                                        : "Quiero adherirme"
                                }
                                className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-black/20 text-white transition-colors ${
                                    restauranteIsAdherido ? "text-red-200" : ""
                                }`}
                            >
                                <Heart
                                    className={`size-4 ${
                                        restauranteIsAdherido ? "fill-current text-red-300" : ""
                                    }`}
                                />
                            </button>
                        </div>
                    </div>

                    <div className="flex w-full items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
                            {logoUrl ? (
                                <SafeImage
                                    src={logoUrl}
                                    alt=""
                                    className="size-full object-contain p-1"
                                    width={44}
                                    height={44}
                                    sizes={fixedSizePx(44)}
                                />
                            ) : (
                                <span className="text-sm font-bold text-[var(--commerce-brand)]">◆</span>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] text-white/75">
                                {sucursal.rub_nom ?? "Comercio"}
                            </p>
                            <h1 className="truncate text-lg font-semibold text-white">
                                {sucursal.suc_nom}
                            </h1>
                            {sucursal.suc_dir ? (
                                <p className="truncate text-xs text-white/70">{sucursal.suc_dir}</p>
                            ) : null}
                        </div>
                    </div>

                    <div data-hero-expand className="w-full">
                        <button
                            type="button"
                            onClick={handleToggleAdherido}
                            className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-white ${
                                restauranteIsAdherido ? "bg-red-500/80" : "bg-black/20"
                            }`}
                        >
                            <Heart
                                className={`size-4 ${restauranteIsAdherido ? "fill-current" : ""}`}
                            />
                            {restauranteIsAdherido ? "Quitar favorito" : "Quiero adherirme"}
                        </button>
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
                    <button
                        type="button"
                        onClick={handleToggleAdherido}
                        aria-label={
                            restauranteIsAdherido
                                ? "Quitar favorito"
                                : "Quiero adherirme"
                        }
                        className={`rounded-lg border p-2 transition-colors ${
                            restauranteIsAdherido
                                ? "border-red-200 bg-red-50"
                                : "border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] hover:bg-[var(--lp-color-surface-subtle)]"
                        }`}
                    >
                        <Heart
                            size={20}
                            className={
                                restauranteIsAdherido
                                    ? "fill-current text-red-500"
                                    : "text-[var(--lp-color-text-secondary)]"
                            }
                        />
                    </button>
                </div>

                <Section title="Ubicación">
                    <div className="w-full max-w-md space-y-2">
                        <OsmMapEmbed
                            address={sucursal.suc_dir}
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
                            <p className="text-sm">{sucursal.suc_dir}</p>
                        </a>
                    </div>
                </Section>

                <Section title="Productos">
                    <FilterCategory />
                </Section>

                <Section>
                    <ProductsContainer
                        negocioId={Number(sucursal.neg_id)}
                        sucursalId={Number(sucursal.suc_id)}
                    />
                </Section>
            </MobileLayout>

            <ModalConfirmation>
                {(handleClose) => {
                    if (modalType === "confirmDelete") {
                        return <ModalConfirmationBody handleClose={handleClose} />;
                    }
                    if (modalType === "addRest") {
                        return <ModalAgregarRestBody handleClose={handleClose} />;
                    }
                    return null;
                }}
            </ModalConfirmation>
        </div>
    );
}
