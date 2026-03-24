"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FileWarning, XCircle, CheckCircle2, XCircle as XCircleIcon, LucideIcon } from "lucide-react";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

interface FeatureCard {
    icon: LucideIcon;
    title: string;
    description: string;
    reverse?: boolean;
}

const VisualComparisonSection = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const leftCardRef = useRef<HTMLDivElement>(null);
    const rightCardRef = useRef<HTMLDivElement>(null);
    const leftImgRef = useRef<HTMLDivElement>(null);
    const rightImgRef = useRef<HTMLDivElement>(null);
    const featuresRef = useRef<(HTMLDivElement | null)[]>([]);

    const featureCards: FeatureCard[] = [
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
            reverse: true // Esta es la del medio, con efecto permanente
        },
        // {
        //     icon: EyeOff,
        //     title: "Gestión a ciegas",
        //     description: "Imposible medir el retorno de la inversión.",
        //     reverse: false
        // }
    ];

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Establecer estados iniciales
            gsap.set(titleRef.current, { opacity: 0, y: 30 });
            gsap.set([leftCardRef.current, rightCardRef.current], { opacity: 0, y: 40 });
            gsap.set([leftImgRef.current, rightImgRef.current], { opacity: 0, y: 120, scale: 1 });
            gsap.set(featuresRef.current.filter(Boolean), { opacity: 0, y: 20 });

            // Timeline principal con animación única al entrar en viewport
            const mainTimeline = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 85%",
                    once: true, // Se ejecuta solo una vez
                    toggleActions: "play none none none" // Play al entrar, no reverse
                }
            });

            // 1. Title entrance
            mainTimeline.to(titleRef.current, {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: "power3.out"
            }, 0);

            // 2. Cards entrance
            mainTimeline.to([leftCardRef.current, rightCardRef.current], {
                y: 0,
                opacity: 1,
                duration: 0.8,
                stagger: 0.2,
                ease: "power2.out"
            }, 0.3);

            // 3. Images popup animation
            mainTimeline.to(leftImgRef.current, {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 1.2,
                ease: "power3.out"
            }, 0.6);

            mainTimeline.to(rightImgRef.current, {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 1.2,
                ease: "power3.out"
            }, 0.8);

            // 4. Features Stagger
            mainTimeline.to(featuresRef.current.filter(Boolean), {
                y: 0,
                opacity: 1,
                duration: 0.6,
                stagger: 0.15,
                ease: "power2.out"
            }, 1.2);

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const addToFeaturesRef = (el: HTMLDivElement | null) => {
        if (el && !featuresRef.current.includes(el)) {
            featuresRef.current.push(el);
        }
    };

    return (
        <section ref={sectionRef} className="w-full bg-white py-16 md:py-24 px-4 overflow-hidden min-h-screen snap-start">
            <div className="max-w-6xl mx-auto flex flex-col items-center">

                {/* --- Title Block --- */}
                <div className="text-center mb-10 md:mb-8">
                    <h2 ref={titleRef} className="text-3xl md:text-5xl font-bold text-[var(--black)] tracking-tight">
                        ¿Aún repartís <span className="text-[var(--violet)]">tarjetas de cartón?</span>
                    </h2>
                </div>

                {/* --- Visual Comparison Block --- */}
                <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-16 max-w-5xl">

                    {/* Card 1: Anticuado (Aged/Cold Look) */}
                    <div ref={leftCardRef} className="relative group overflow-hidden rounded-3xl bg-[#F0F0F2] border border-[#E0E0E2] min-h-[320px] md:min-h-[400px] flex flex-col items-center justify-end px-6 pt-10 pb-0 hover:scale-[1.02] transition-transform duration-500 ease-out origin-bottom">
                        {/* Badge */}
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 bg-[#D4D4D6] rounded-full text-xs font-semibold text-[#6E6E73] uppercase tracking-wide z-10 shadow-sm border border-[#C5C5C7]">
                            <XCircleIcon size={14} />
                            Anticuado
                        </div>

                        {/* Image Container */}
                        <div className="relative w-full max-w-[280px] md:max-w-[320px] aspect-[4/5] flex items-end justify-center pointer-events-none">
                            <div ref={leftImgRef} className="relative w-full h-full transform translate-y-8 flex items-end justify-center">
                                <Image
                                    src="/imgs/biletera.png"
                                    alt="Billetera desordenada"
                                    fill
                                    className="object-contain object-bottom drop-shadow-xl"
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Moderno (Digital/Violet Look) */}
                    <div ref={rightCardRef} className="relative group overflow-hidden rounded-3xl bg-gradient-to-b from-[#F7F5FF] to-[var(--violet)]/10 border border-[var(--violet)]/20 min-h-[320px] md:min-h-[400px] flex flex-col items-center justify-end px-6 pt-10 pb-0 shadow-lg shadow-[var(--violet)]/5 hover:scale-[1.02] transition-transform duration-500 ease-out origin-bottom">
                        {/* Badge */}
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 bg-[var(--violet)] text-white rounded-full text-xs font-semibold uppercase tracking-wide z-10 shadow-sm shadow-[var(--violet)]/30">
                            <CheckCircle2 size={14} />
                            Moderno con Loopin
                        </div>

                        {/* Image Container */}
                        <div className="relative w-full max-w-[280px] md:max-w-[320px] aspect-[4/5] flex items-end justify-center pointer-events-none">
                            <div ref={rightImgRef} className="relative w-full h-full transform translate-y-8 z-10">
                                <Image
                                    src="/imgs/mobile.png"
                                    alt="App Loopin moderna"
                                    fill
                                    className="object-contain object-bottom drop-shadow-2xl"
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                />
                            </div>
                            {/* Glow effect behind mobile */}
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[60%] bg-[var(--violet)]/20 blur-[60px] rounded-full pointer-events-none -z-10"></div>
                        </div>
                    </div>

                </div>

                {/* --- Features Text (Subordinate) — 2 cols, ancho por card --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-6 w-full max-w-3xl mx-auto px-4 mt-6 justify-items-stretch">
                    {featureCards.map((card, index) => {
                        const Icon = card.icon;
                        const isReversed = card.reverse;
                        
                        return (
                            <div key={index} ref={addToFeaturesRef} className="flex flex-col items-center text-center min-w-0">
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
                                    <p className="text-[15px] text-[var(--gray-500)] max-w-[300px] leading-relaxed">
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
