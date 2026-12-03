"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FileWarning, XCircle, CheckCircle2, XCircle as XCircleIcon, LucideIcon } from "lucide-react";
import { isCompactLanding, onceInViewTrigger, prefersReducedMotion, shouldDeferReveal, SCROLL_REVEAL } from "./hooks/scrollReveal";

gsap.registerPlugin(ScrollTrigger);

interface FeatureCard {
    icon: LucideIcon;
    title: string;
    description: string;
    reverse?: boolean;
}

const FEATURE_CARDS: FeatureCard[] = [
    {
        icon: FileWarning,
        title: "Se pierden o rompen",
        description: "Las tarjetas físicas terminan olvidadas o en la basura.",
        reverse: false
    },
    {
        icon: XCircle,
        title: "Datos inexistentes",
        description: "No sabés quién vuelve ni qué compra tu cliente.",
        reverse: true
    },
];

const VisualComparisonSection = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const leftCardRef = useRef<HTMLDivElement>(null);
    const rightCardRef = useRef<HTMLDivElement>(null);
    const leftImgRef = useRef<HTMLDivElement>(null);
    const rightImgRef = useRef<HTMLDivElement>(null);
    const featuresRef = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        if (prefersReducedMotion() || isCompactLanding()) return;

        const ctx = gsap.context(() => {
            if (shouldDeferReveal(sectionRef.current)) {
                gsap.set(titleRef.current, { opacity: 0, y: 30 });
                gsap.set([leftCardRef.current, rightCardRef.current], { opacity: 0, y: 40 });
                gsap.set([leftImgRef.current, rightImgRef.current], { opacity: 0, y: 120, scale: 1 });
                gsap.set(featuresRef.current.filter(Boolean), { opacity: 0, y: 20 });
            }

            const mainTimeline = gsap.timeline({
                scrollTrigger: onceInViewTrigger(sectionRef.current),
            });

            mainTimeline.to(titleRef.current, {
                y: 0,
                opacity: 1,
                duration: SCROLL_REVEAL.duration,
                ease: "power3.out"
            }, 0);

            mainTimeline.to([leftCardRef.current, rightCardRef.current], {
                y: 0,
                opacity: 1,
                duration: SCROLL_REVEAL.duration,
                stagger: SCROLL_REVEAL.stagger,
                ease: "power2.out"
            }, 0.35);

            mainTimeline.to(leftImgRef.current, {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: SCROLL_REVEAL.durationLong,
                ease: "power3.out"
            }, 0.7);

            mainTimeline.to(rightImgRef.current, {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: SCROLL_REVEAL.durationLong,
                ease: "power3.out"
            }, 0.95);

            mainTimeline.to(featuresRef.current.filter(Boolean), {
                y: 0,
                opacity: 1,
                duration: SCROLL_REVEAL.durationShort,
                stagger: SCROLL_REVEAL.staggerTight,
                ease: "power2.out"
            }, 1.35);

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const addToFeaturesRef = (el: HTMLDivElement | null) => {
        if (el && !featuresRef.current.includes(el)) {
            featuresRef.current.push(el);
        }
    };

    return (
        <section ref={sectionRef} className="w-full bg-transparent pt-8 md:pt-12 pb-16 md:pb-24 px-4 overflow-hidden min-h-0 md:min-h-screen relative">
            {/* eslint-disable-next-line no-restricted-syntax -- brillo decorativo: la escala de blur termina en blur-3xl (64px) y este se vería más nítido */}
            <div className="absolute top-[20%] right-[-10%] w-[30%] h-[30%] bg-[var(--violet)]/5 blur-[120px] rounded-full pointer-events-none z-0" />
            <div className="relative z-10 max-w-6xl mx-auto flex flex-col items-center">

                {/* --- Title Block --- */}
                <div className="text-center mb-10 md:mb-8">
                    <h2 ref={titleRef} className="text-3xl md:text-5xl font-bold text-[var(--black)] tracking-tight">
                        ¿Aún repartís <span className="text-[var(--violet)]">tarjetas de cartón?</span>
                    </h2>
                </div>

                {/* --- Visual Comparison Block --- */}
                <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-16 max-w-5xl">

                    {/* Card 1: Anticuado (Aged/Cold Look) */}
                    <div ref={leftCardRef} className="relative group overflow-hidden rounded-3xl bg-[var(--lp-neutral-100)] border border-[var(--lp-neutral-200)] min-h-0 md:min-h-100 flex flex-col items-center justify-end px-6 pt-16 pb-6 md:pt-20 md:pb-8 md:hover:scale-[1.02] transition-transform duration-500 ease-out origin-bottom">
                        {/* Badge */}
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 bg-[var(--lp-neutral-300)] rounded-full text-xs font-semibold text-[var(--lp-neutral-500)] uppercase tracking-wide whitespace-nowrap z-10 shadow-sm border border-[var(--lp-neutral-300)]">
                            <XCircleIcon size={14} />
                            Anticuado
                        </div>

                        {/* Image Container */}
                        <div className="relative w-full max-w-[280px] aspect-[8/5] pointer-events-none">
                            <div ref={leftImgRef} className="relative w-full h-full">
                                <Image
                                    src="/imgs/biletera.png"
                                    alt="Billetera desordenada"
                                    fill
                                    className="object-contain drop-shadow-xl"
                                    sizes={IMAGE_SIZES.comparisonPanel}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Moderno (Digital/Violet Look) */}
                    <div ref={rightCardRef} className="relative group overflow-hidden rounded-3xl bg-gradient-to-b from-[var(--lp-brand-50)] to-[var(--violet)]/10 border border-[var(--violet)]/20 min-h-0 md:min-h-100 flex flex-col items-center justify-end px-6 pt-16 pb-6 md:pt-20 md:pb-8 shadow-lg shadow-[var(--violet)]/5 md:hover:scale-[1.02] transition-transform duration-500 ease-out origin-bottom">
                        {/* Badge */}
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 bg-[var(--violet)] text-white rounded-full text-xs font-semibold uppercase tracking-wide whitespace-nowrap z-10 shadow-sm shadow-[var(--violet)]/30">
                            <CheckCircle2 size={14} />
                            Moderno con Loopin
                        </div>

                        {/* Image Container */}
                        <div className="relative w-full max-w-[200px] md:max-w-[240px] aspect-[5/6] pointer-events-none">
                            <div ref={rightImgRef} className="relative w-full h-full z-10">
                                <Image
                                    src="/imgs/mobile.png"
                                    alt="App Loopin moderna"
                                    fill
                                    className="object-contain drop-shadow-2xl"
                                    sizes={IMAGE_SIZES.comparisonPanel}
                                />
                            </div>
                            {/* Glow effect behind mobile */}
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[60%] bg-[var(--violet)]/20 blur-3xl rounded-full pointer-events-none -z-10"></div>
                        </div>
                    </div>

                </div>

                {/* --- Features Text (Subordinate) — 2 cols, ancho por card --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-6 w-full max-w-3xl mx-auto px-4 mt-6 justify-items-stretch">
                    {FEATURE_CARDS.map((card) => {
                        const Icon = card.icon;
                        const isReversed = card.reverse;
                        
                        return (
                            <div key={card.title} ref={addToFeaturesRef} className="flex flex-col items-center text-center min-w-0">
                                <div className={`group w-full max-w-md flex flex-col items-center text-center px-6 py-5 rounded-2xl transition-all duration-300 ease-out ${
                                    isReversed 
                                        ? 'scale-[1.04] bg-[var(--violet)]/5 shadow-sm' 
                                        : 'md:hover:scale-[1.04] md:hover:bg-[var(--violet)]/5 md:hover:shadow-sm'
                                }`}>
                                    <div className={`mb-3 transition-all duration-300 ${
                                        isReversed
                                            ? 'text-[var(--violet)] scale-110 -translate-y-0.5'
                                            : 'text-[var(--gray-600)] md:group-hover:text-[var(--violet)] md:group-hover:scale-110 md:group-hover:-translate-y-0.5'
                                    }`}>
                                        <Icon size={28} strokeWidth={1.5} />
                                    </div>
                                    <h4 className="text-lg font-bold text-[var(--black)] mb-2">
                                        {card.title}
                                    </h4>
                                    <p className="text-base text-[var(--gray-500)] max-w-75 leading-relaxed">
                                        {card.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

            </div>
        </section>
    );
};

export default VisualComparisonSection;
