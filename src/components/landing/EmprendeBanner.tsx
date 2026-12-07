"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import emprendeBanner from "../../../public/logos/emprende-plus-banner.jpg";
import useWhp from "./hooks/useWhp";

const WHATSAPP_NUMBER = "5493512100595";
const WHATSAPP_MESSAGE =
    "Holaa! los conocí en el Emprende+ y quiero saber mas sobre Loopin";

/**
 * Colores de la marca Emprende+, no de Loopin: el fondo tiene que coincidir con
 * el de la imagen del banner. Viven acá y no en los tokens porque son de una
 * campaña puntual de otra marca.
 */
const EMPRENDE_COLORS = {
    "--emprende-bg": "#6522c0",
    "--emprende-ink": "#671fbf",
    "--emprende-accent": "#C6DE3A",
    "--emprende-accent-ink": "#3a146e",
} as CSSProperties;

export default function EmprendeBanner() {
    const { sendMessage } = useWhp({
        number: WHATSAPP_NUMBER,
        message: WHATSAPP_MESSAGE,
    });

    return (
        <section
            aria-label="Emprende+"
            style={EMPRENDE_COLORS}
            className="relative z-10 w-full bg-[var(--emprende-bg)] bg-[url('/logos/emprende-plus-grain.jpg')] bg-[length:100%_auto] bg-repeat-y"
        >
            <Image
                src={emprendeBanner}
                alt="Emprende+ formación + evolución"
                sizes="100vw"
                className="block h-auto w-full"
            />
            <div className="-mt-[18.6%] flex flex-col items-center px-6 pb-14 text-center">
                <h2 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                    Si nos conociste en el Emprende+
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg md:text-xl">
                    Tenés atención personalizada
                </p>
                <button
                    type="button"
                    onClick={sendMessage}
                    className="mt-8 rounded-full bg-white px-8 py-3 text-sm font-semibold text-[var(--emprende-ink)] transition-colors hover:bg-[var(--emprende-accent)] hover:text-[var(--emprende-accent-ink)]"
                >
                    Comunicate con nosotros
                </button>
            </div>
        </section>
    );
}
