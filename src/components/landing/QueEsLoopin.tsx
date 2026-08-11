"use client";

import { useEffect, useRef } from "react";
import { Youtube } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Button from "@/components/ui/buttons/Button";
import { useEncargadoRegisterNavigation } from "@/hooks/register/encargado/useEncargadoRegisterNavigation";
import {
    onceInViewTrigger,
    prefersReducedMotion,
    SCROLL_REVEAL,
    SCROLL_REVEAL_EASE,
} from "./hooks/scrollReveal";

gsap.registerPlugin(ScrollTrigger);

const YOUTUBE_VIDEO_ID = "x5v_tDwqslE";
const YOUTUBE_WATCH_URL = `https://www.youtube.com/watch?v=${YOUTUBE_VIDEO_ID}`;
const YOUTUBE_EMBED_URL = `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}`;

/**
 * “Qué es Loopin” — title → subtitle → CTAs → embed YouTube (scroll reveal).
 */
export default function QueEsLoopin() {
    const sectionRef = useRef<HTMLElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const actionsRef = useRef<HTMLDivElement>(null);
    const videoWrapRef = useRef<HTMLDivElement>(null);

    const { goToStep1 } = useEncargadoRegisterNavigation();

    useEffect(() => {
        if (!sectionRef.current) return;
        if (prefersReducedMotion()) return;

        const ctx = gsap.context(() => {
            const targets = [
                titleRef.current,
                textRef.current,
                actionsRef.current,
                videoWrapRef.current,
            ].filter(Boolean);

            gsap.set(targets, { opacity: 0, y: 24 });

            const tl = gsap.timeline({
                scrollTrigger: onceInViewTrigger(sectionRef.current),
            });

            tl.to(
                titleRef.current,
                {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.duration,
                    ease: SCROLL_REVEAL_EASE,
                },
                0
            );

            tl.to(
                textRef.current,
                {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.durationShort,
                    ease: SCROLL_REVEAL_EASE,
                },
                0.22
            );

            tl.to(
                actionsRef.current,
                {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.durationShort,
                    ease: SCROLL_REVEAL_EASE,
                },
                0.42
            );

            tl.to(
                videoWrapRef.current,
                {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.durationLong,
                    ease: SCROLL_REVEAL_EASE,
                },
                0.62
            );
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const openYoutube = () => {
        window.open(YOUTUBE_WATCH_URL, "_blank", "noopener,noreferrer");
    };

    return (
        <section
            ref={sectionRef}
            id="que-hacemos"
            className="relative z-10 w-full snap-start px-4 py-12 sm:px-6 sm:py-14 md:px-8 md:py-16 !min-h-0 sm:!min-h-0"
            style={{ background: "var(--lp-gradient-brand)" }}
        >
            <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-5 text-center sm:gap-6 md:max-w-6xl md:gap-8 lg:max-w-7xl">
                <h2
                    ref={titleRef}
                    className="max-w-3xl text-3xl font-bold tracking-tight text-white leading-tight sm:text-4xl md:text-5xl lg:text-6xl"
                >
                    Qué es Loopin
                </h2>

                <p
                    ref={textRef}
                    className="max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg md:text-xl"
                >
                    Sistema de puntos y fidelización para comercios. Herramientas
                    pensadas para que cada cliente vuelva — no solo para hacer
                    anuncios.
                </p>

                <div
                    ref={actionsRef}
                    className="flex w-full flex-row items-center justify-center gap-2 sm:w-auto sm:gap-4"
                >
                    <Button
                        variant="cta"
                        rounded="full"
                        size="sm"
                        className="min-w-0 flex-1 sm:flex-none px-3 py-2.5 text-xs sm:text-sm sm:px-8 sm:py-3 ![background-image:none] !bg-white !text-[var(--lp-brand-950)] hover:!bg-white/95 shadow-xl border-transparent"
                        onClick={goToStep1}
                    >
                        Quiero comenzar
                    </Button>
                    <Button
                        variant="glass"
                        rounded="full"
                        size="sm"
                        icon={Youtube}
                        iconPosition="left"
                        className="min-w-0 flex-1 sm:flex-none px-3 py-2.5 text-xs sm:text-sm sm:px-8 sm:py-3 font-semibold !bg-transparent !text-white !border-white/50 hover:!bg-white/10"
                        onClick={openYoutube}
                    >
                        Ver en YouTube
                    </Button>
                </div>

                <div
                    ref={videoWrapRef}
                    className="relative w-full overflow-hidden rounded-2xl aspect-video bg-black/40 sm:rounded-3xl"
                >
                    <iframe
                        className="absolute inset-0 h-full w-full border-0"
                        src={YOUTUBE_EMBED_URL}
                        title="Qué es Loopin"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                    />
                </div>
            </div>
        </section>
    );
}
