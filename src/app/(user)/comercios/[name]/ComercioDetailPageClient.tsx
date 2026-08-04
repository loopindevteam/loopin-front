"use client";



import type { CSSProperties } from "react";

import FilterCategory from "@/components/FilterCategory";

import HeroLayout from "@/components/layouts/HeroLayout";

import MobileLayout from "@/components/layouts/MobileLayout";

import GradientCard from "@/components/GradientCard";

import ProductsContainer from "@/components/ProductsContainer";

import Section from "@/components/Section";

import BackButton from "@/components/ui/buttons/BackButton";

import Icon from "@/components/ui/Icon";

import PuntosCounter from "@/components/PuntosCounter";

import ComercioStickyHeader from "@/components/ComercioStickyHeader";

import { Heart, MapPin } from "lucide-react";

import { useSucursalesCliente } from "@/hooks/useSucursales";

import { useTarjetas } from "@/hooks/useTarjetas";

import { getCleanUrl } from "@/data/utils";

import { SafeImage } from "@/components/ui/SafeImage";

import { fixedSizePx } from "@/lib/next-image/imageSizes";

import type { Sucursal } from "@/types/sucursal";

import { resolveBrandColor } from "@/lib/business/brand";

import { useRestaurantStore } from "@/stores/useRestaurantStore";

import { useModalStore } from "@/stores/useModalStore";

import ModalConfirmation from "@/components/modals/ModalConfirmation";

import ModalAgregarRestBody from "@/components/modals/templates/BodyAgregarRestaurante";

import ModalConfirmationBody from "@/components/modals/templates/BodyEliminarRestaurante";



interface ComercioDetailPageClientProps {

    sucursal: Sucursal;

}



export default function ComercioDetailPageClient({

    sucursal,

}: ComercioDetailPageClientProps) {

    const { isAdherida } = useSucursalesCliente();

    const { getTarjetaBySucursal } = useTarjetas();

    const setIdRestaurantSelected = useRestaurantStore((state) => state.setIdRestaurantSelected);

    const openModal = useModalStore((state) => state.openModal);

    const modalType = useModalStore((state) => state.modalType);



    const tarjetaActual = getTarjetaBySucursal(sucursal.suc_id, sucursal.neg_id);

    const restauranteIsAdherido = isAdherida(sucursal.suc_id, sucursal.neg_id);

    const brandColor = resolveBrandColor(sucursal.suc_color);

    const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    const handleToggleAdherido = () => {
        setIdRestaurantSelected(sucursal.suc_id, sucursal.neg_id);
        openModal(restauranteIsAdherido ? "confirmDelete" : "addRest");
    };



    return (

        <div

            style={

                {

                    ["--commerce-brand" as string]: brandColor,

                    ["--violet" as string]: brandColor,

                } as CSSProperties

            }

        >
            <div className="md:hidden">

                <HeroLayout>

                    {tarjetaActual && (

                        <PuntosCounter

                            tarjetaActual={tarjetaActual}

                            restauranteSeleccionado={sucursal}

                            variant="mobile"

                        />

                    )}



                    <div className={`flex items-center justify-between w-full ${tarjetaActual ? 'mt-12' : ''}`}>

                        <BackButton />

                        <span className="flex items-center justify-center gap-2">

                            <Icon
                                name="heart"
                                filled={restauranteIsAdherido}
                                onClick={handleToggleAdherido}
                                ariaLabel={restauranteIsAdherido ? "Quitar de mis comercios" : "Agregar a mis comercios"}
                            />

                        </span>

                    </div>



                    <div className="md:hidden w-full">

                        <Section>

                            <div className="flex flex-col w-full">

                                <h2 className="text-2xl font-bold text-white/90">

                                    {sucursal.suc_nom}

                                </h2>

                            </div>

                            <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 flex items-center justify-center shadow-sm border border-white/60 hover:shadow-md hover:border-[var(--rose)] transition-all duration-200 min-h-[6rem]">

                                <SafeImage

                                    src={getCleanUrl(sucursal.suc_url_foto)}

                                    alt="logo"

                                    className="w-20 h-20 object-contain"

                                    width={64}

                                    height={64}

                                    sizes={fixedSizePx(80)}

                                />

                            </div>

                        </Section>

                    </div>

                </HeroLayout>

            </div>



            <ComercioStickyHeader
                logoUrl={sucursal.suc_url_foto}
                nombre={sucursal.suc_nom}
                puntos={tarjetaActual?.tar_puntos_disponibles ?? 0}
            />

            <div className="hidden md:block">

                <div className="space-y-6 pt-20">

                    <GradientCard>

                        <div className="flex items-center justify-between">

                            <div className="flex items-start gap-4 flex-col">

                                <BackButton />

                                <div className="flex items-center gap-3">

                                    <div>

                                        <h1 className="text-[var(--violet)] text-2xl font-bold">

                                            {sucursal.suc_nom}

                                        </h1>

                                    </div>

                                </div>

                            </div>



                            <div className="flex items-center gap-3">

                                <button type="button"

                                    onClick={handleToggleAdherido}

                                    aria-label={restauranteIsAdherido ? "Quitar de mis comercios" : "Agregar a mis comercios"}

                                    className={`p-2 rounded-lg hover:bg-white transition-colors border border-white/60 ${restauranteIsAdherido

                                        ? "bg-red-100 border-red-200"

                                        : "bg-white/70"

                                        }`}

                                >

                                    <Heart

                                        size={20}

                                        className={

                                            restauranteIsAdherido

                                                ? "text-red-500 fill-current"

                                                : "text-[var(--violet)]"

                                        }

                                    />

                                </button>

                            </div>

                        </div>

                    </GradientCard>

                </div>

            </div>



            <MobileLayout>

                <Section title="Ubicación">

                    {googleMapsApiKey ? (
                        <div className="w-full h-60 overflow-hidden rounded-xl shadow-md">
                            <iframe
                                src={`https://www.google.com/maps/embed/v1/place?key=${googleMapsApiKey}&q=${encodeURIComponent(sucursal.suc_dir)}`}
                                title={`Ubicación de ${sucursal.suc_nom}`}
                                className="h-full w-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                    ) : (
                        <div className="w-full h-60 p-2 bg-[var(--violet)] rounded-xl shadow-md">
                            <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sucursal.suc_dir)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl bg-violet-50 text-violet-700 transition-colors hover:bg-violet-100"
                            >
                                <MapPin size={32} aria-hidden />
                                <span className="px-4 text-center text-sm font-medium">Ver ubicación en Google Maps</span>
                            </a>
                        </div>
                    )}

                    <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sucursal.suc_dir)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 mt-2 text-[var(--violet)] hover:underline"
                    >

                        <MapPin size={16} />

                        <p className="text-sm">{sucursal.suc_dir}</p>

                    </a>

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


