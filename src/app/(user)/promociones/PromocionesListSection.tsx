"use client";

import Link from "next/link";
import type { CodigoPromocional } from "@/types/codigos";
import Product from "@/components/Product";
import Section from "@/components/Section";
import { promoSliderTrackClass, promoSlideClass } from "@/components/promoSliderClasses";

interface PromocionesListSectionProps {
    codigosPromocionales: CodigoPromocional[];
}

export default function PromocionesListSection({ codigosPromocionales }: PromocionesListSectionProps) {
    return (
        <Section title="Promociones disponibles">
            <div className="w-full min-w-0">
                <div className={promoSliderTrackClass}>
                    {codigosPromocionales.map((codigoPromocional) => (
                        <div
                            key={codigoPromocional.cod_prom_publico}
                            className={promoSlideClass}
                        >
                            <Product variant="promocional" codigoPromocional={codigoPromocional} />
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-8 text-center">
                <p className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-gray-500 sm:text-sm">
                    ¿No encuentras lo que buscas?
                    <Link href="/sucursales" className="text-xs text-gray-500 underline transition-colors hover:text-[var(--violet)] sm:text-sm">
                        Visita nuestras sucursales
                    </Link>
                </p>
            </div>
        </Section>
    );
}
