"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { fixedSizePx, IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Logos data for the slider
const logos = [
    { src: "/logos/shell-logo.png", alt: "Shell" },
    { src: "/logos/mc-logo.png", alt: "McDonald's" },
    { src: "/logos/ypf-logo.png", alt: "YPF" },
    { src: "/logos/farmacity-logo.png", alt: "Farmacity" },
    { src: "/logos/starbucks-logo.png", alt: "Starbucks" },
    { src: "/logos/grido-logo.png", alt: "Grido" },
];

const LoyaltySection = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const bridgeRef = useRef<HTMLParagraphElement>(null);
    const logosRef = useRef<(HTMLDivElement | null)[]>([]);
    const sliderRef = useRef<HTMLDivElement>(null);
    // const finalRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
        // Only apply floating logos animation on desktop (md and up)
        const isDesktop = window.matchMedia("(min-width: 768px)").matches;

        if (isDesktop && logosRef.current) {
            // Ensure logos are hidden initially to prevent flash before animation
            gsap.set(logosRef.current, { opacity: 0, scale: 0.5 });
        }

        const ctx = gsap.context(() => {
            // Establecer estados iniciales
            if (titleRef.current) {
                gsap.set(titleRef.current, {
                    opacity: 0.3, // Visible pero tenue para que siempre se vea
                    y: 20 // Menos movimiento para que sea más sutil
                });
            }
            if (bridgeRef.current) {
                gsap.set(bridgeRef.current, {
                    opacity: 0.3, // Visible pero tenue
                    y: 15 // Menos movimiento
                });
            }
            if (!isDesktop && sliderRef.current) {
                gsap.set(sliderRef.current, {
                    opacity: 0.3, // Visible pero tenue
                    y: 15 // Menos movimiento
                });
            }

            // Main Timeline con animación única al entrar en viewport
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 85%",
                    once: true, // Se ejecuta solo una vez
                    toggleActions: "play none none none" // Play al entrar, no reverse
                }
            });

            // 1. Title Entrance
            if (titleRef.current) {
                tl.to(titleRef.current, {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    ease: "power2.out"
                }, 0);
            }

            // 2. Logos: Gentle Float & Entrance (Desktop only)
            if (isDesktop) {
                const logosTimeline = gsap.timeline({
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 85%",
                        once: true, // Se ejecuta solo una vez
                        toggleActions: "play none none none" // Play al entrar, no reverse
                    }
                });

                logosRef.current.forEach((logo, i) => {
                    if (!logo) return;

                    // Entrance animation en timeline
                    logosTimeline.to(logo, {
                        opacity: 1,
                        scale: 1,
                        duration: 0.8,
                        ease: "back.out(1.5)"
                    }, 0.3 + i * 0.1);

                    // Start floating animation (separate, no vinculado al scroll)
                    gsap.to(logo, {
                        y: "random(-36, 36)",
                        x: "random(-22, 22)",
                        rotation: "random(-10, 10)",
                        duration: "random(2.2, 3.5)",
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                        delay: 1 + i * 0.1
                    });
                });
            }

            // 3. Mobile Slider Entrance Animation
            if (!isDesktop && sliderRef.current) {
                tl.to(sliderRef.current, {
                    opacity: 1,
                    y: 0,
                    duration: 0.7,
                    ease: "power2.out"
                }, 0.3);
            }

            // 4. Bridge Phrase
            if (bridgeRef.current) {
                tl.to(bridgeRef.current, {
                    opacity: 1,
                    y: 0,
                    duration: 0.7,
                    ease: "power2.out"
                }, 0.5);
            }

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const addToLogosRef = (el: HTMLDivElement | null) => {
        if (el && !logosRef.current.includes(el)) {
            logosRef.current.push(el);
        }
    };

    return (
        <section ref={sectionRef} className="w-full bg-transparent pt-16 md:pt-24 pb-8 md:pb-10 px-4 overflow-hidden relative md:h-screen snap-start flex flex-col">

            {/* --- Main Block: Authority --- */}
            <div className="relative w-full max-w-7xl mx-auto h-auto md:flex-1 flex flex-col justify-center items-center px-4 py-8 md:py-0">

                {/* Floating Logos Container - Absolute relative to the authority block (Desktop only) */}
                <div className="absolute inset-0 pointer-events-none z-0 hidden md:block" style={{ perspective: '1000px' }}>

                    {/* 1. TOP LEFT (Shell) - Further out */}
                    <div ref={addToLogosRef} className="absolute top-[0%] md:top-[5%] left-[2%] md:left-[5%] lg:left-[5%] will-change-transform">
                        <div className="relative w-18 h-18 md:w-20 md:h-20 lg:w-28 lg:h-28 grayscale-[20%] opacity-90">
                            <Image src="/logos/shell-logo.png" alt="Shell" fill sizes={IMAGE_SIZES.brandSliderDesktop} className="object-contain drop-shadow-sm" />
                        </div>
                    </div>

                    {/* 2. TOP RIGHT (McDonald's) - Further out */}
                    <div ref={addToLogosRef} className="absolute top-[-2%] md:top-[5%] right-[2%] md:right-[5%] lg:right-[5%] will-change-transform">
                        <div className="relative w-16 h-16 md:w-18 md:h-18 lg:w-24 lg:h-24 grayscale-[20%] opacity-90">
                            <Image src="/logos/mc-logo.png" alt="McDonald's" fill sizes={IMAGE_SIZES.brandSliderDesktop} className="object-contain drop-shadow-sm" />
                        </div>
                    </div>

                    {/* 3. CENTER LEFT (YPF) - Further out */}
                    <div ref={addToLogosRef} className="absolute top-[40%] left-[0%] md:left-[2%] lg:left-[2%] will-change-transform">
                        <div className="relative w-18 h-14 md:w-20 md:h-16 lg:w-28 lg:h-24 grayscale-[20%] opacity-90">
                            <Image src="/logos/ypf-logo.png" alt="YPF" fill sizes={IMAGE_SIZES.brandSliderDesktop} className="object-contain drop-shadow-sm" />
                        </div>
                    </div>

                    {/* 4. CENTER RIGHT (Farmacity) - Further out */}
                    <div ref={addToLogosRef} className="absolute top-[42%] right-[0%] md:right-[2%] lg:right-[2%] will-change-transform">
                        <div className="relative w-28 h-14 md:w-32 md:h-16 lg:w-44 lg:h-24 grayscale-[20%] opacity-90">
                            <Image src="/logos/farmacity-logo.png" alt="Farmacity" fill sizes={IMAGE_SIZES.brandSliderDesktop} className="object-contain drop-shadow-sm" />
                        </div>
                    </div>

                    {/* 5. BOTTOM LEFT (Starbucks) - Further out */}
                    <div ref={addToLogosRef} className="absolute bottom-[0%] md:bottom-[10%] left-[5%] md:left-[12%] lg:left-[15%] will-change-transform">
                        <div className="relative w-18 h-18 md:w-20 md:h-20 lg:w-28 lg:h-28 grayscale-[20%] opacity-90">
                            <Image src="/logos/starbucks-logo.png" alt="Starbucks" fill sizes={IMAGE_SIZES.brandSliderDesktop} className="object-contain drop-shadow-sm" />
                        </div>
                    </div>

                    {/* 6. BOTTOM RIGHT (Grido) - Further out */}
                    <div ref={addToLogosRef} className="absolute bottom-[-5%] md:bottom-[5%] right-[5%] md:right-[12%] lg:right-[15%] will-change-transform">
                        <div className="relative w-18 h-18 md:w-20 md:h-20 lg:w-28 lg:h-28 grayscale-[20%] opacity-90">
                            <Image src="/logos/grido-logo.png" alt="Grido" fill sizes={IMAGE_SIZES.brandSliderDesktop} className="object-contain drop-shadow-sm" />
                        </div>
                    </div>

                </div>

                {/* Central Title Block */}
                <div className="relative z-10 flex flex-col items-center">
                    {/* Badge */}
                    {/* <div ref={badgeRef} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--violet)]/10 text-[var(--violet)] text-xs font-bold tracking-wider uppercase mb-5 border border-[var(--violet)]/20">
                        <BarChart3 size={12} strokeWidth={3} />
                        <span>Fidelización inteligente</span>
                    </div> */}

                    {/* Title with Violet Highlight */}
                    <h2
                        ref={titleRef}
                        className="text-4xl md:text-6xl lg:text-7xl font-bold text-[var(--black)] text-center max-w-4xl leading-[1.05] tracking-tight"
                    >
                        Las marcas más grandes del mundo <span className="text-[var(--violet)]">fidelizan con puntos</span>
                    </h2>
                </div>
            </div>

            {/* --- Mobile Slider - Horizontal Infinite Scroll --- */}
            <div ref={sliderRef} className="block md:hidden w-full mt-8 mb-8 relative z-10 overflow-hidden">
                <div className="relative w-full">
                    {/* Slider Track - Infinite Loop */}
                    <div className="flex animate-slide-infinite" style={{ width: 'max-content' }}>
                        {/* Render multiple sets for seamless infinite loop */}
                        {[...Array(4)].map((_, setIndex) => (
                            logos.map((logo, logoIndex) => (
                                <div
                                    key={`logo-${setIndex}-${logoIndex}`}
                                    className="flex-shrink-0 flex items-center justify-center"
                                    style={{ 
                                        width: '120px', 
                                        height: '96px',
                                        paddingLeft: '24px',
                                        paddingRight: '24px'
                                    }}
                                >
                                    <div className="relative w-20 h-20 grayscale-[20%] opacity-90">
                                        <Image
                                            src={logo.src}
                                            alt={logo.alt}
                                            fill
                                            className="object-contain drop-shadow-sm"
                                            sizes={fixedSizePx(80)}
                                        />
                                    </div>
                                </div>
                            ))
                        ))}
                    </div>
                </div>
            </div>

            {/* --- Bridge Phrase - Compacted Margins --- */}
            <div className="w-full max-w-4xl mx-auto text-center mb-12 md:mb-8 px-4 relative z-10 md:mt-8">
                <p ref={bridgeRef} className="text-xl md:text-2xl text-[var(--gray-600)] font-medium leading-relaxed">
                    Por algo lo hacen… <br className="hidden md:block" />
                    <span className="text-[var(--black)]">
                        y ahora vos también podés tener el{" "}
                        <span className="relative inline-block">
                            mismo sistema.
                            <span
                                aria-hidden
                                className="absolute -bottom-1 left-0 w-full h-[2px] bg-[var(--violet)] opacity-30 rounded-full"
                            />
                        </span>
                    </span>
                </p>
            </div>

            {/* Decorative background — continúa visualmente hacia la sección siguiente */}
            <div className="absolute top-[30%] left-[-10%] w-[30%] h-[30%] bg-[var(--violet)]/5 blur-[120px] rounded-full pointer-events-none z-0"></div>
            <div className="absolute bottom-[-5%] right-[10%] w-[25%] h-[25%] bg-[var(--violet)]/5 blur-[100px] rounded-full pointer-events-none z-0"></div>
        </section>
    );
};

export default LoyaltySection;
