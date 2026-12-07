"use client";

import React, { useState, useEffect, useRef } from "react";
import Section from "./Section";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
    isCompactLanding,
    onceInViewTrigger,
    prefersReducedMotion,
    shouldDeferReveal,
    SCROLL_REVEAL,
    SCROLL_REVEAL_EASE,
} from "./hooks/scrollReveal";

gsap.registerPlugin(ScrollTrigger);

interface PhoneMockupProps {
    videoSrc: string;
    className?: string;
}

const STATS = [
    { value: 500, label: "Comercios" },
    { value: "85%", label: "De los clientes, vuelven" },
    { value: "92%", label: "Rentabilidad" },
] as const;

interface AnimatedCounterProps {
    value: number | string;
    duration?: number;
    className?: string;
    active: boolean;
}

const AnimatedCounter = ({
    value,
    duration = 2.5,
    className = "",
    active,
}: AnimatedCounterProps) => {
    const [count, setCount] = useState(0);
    const hasAnimated = useRef(false);

    const isPercentage = typeof value === "string" && value.includes("%");
    const numericValue = isPercentage
        ? parseInt(value.replace("%", ""), 10)
        : typeof value === "number"
          ? value
          : parseInt(String(value), 10);
    const isAnimatable = !Number.isNaN(numericValue);

    useEffect(() => {
        if (!active || hasAnimated.current || !isAnimatable) return;

        hasAnimated.current = true;
        const startTime = Date.now();
        const endValue = numericValue;

        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(endValue * easeOutQuart));

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setCount(endValue);
            }
        };

        requestAnimationFrame(animate);
    }, [active, numericValue, duration, isAnimatable]);

    if (!isAnimatable) {
        return <span className={className}>{value}</span>;
    }

    const displayValue = isPercentage ? `${count}%` : count;

    return <span className={className}>{displayValue}</span>;
};

const PhoneMockup = ({ videoSrc, className = "" }: PhoneMockupProps) => {
    return (
        <div className={`relative ${className}`}>
            <div
                className="pointer-events-none absolute left-1/2 top-1/2 h-[85%] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-3xl"
                style={{ background: "var(--lp-gradient-brand)" }}
                aria-hidden
            />

            <div className="relative mx-auto w-70 sm:w-75 lg:w-85 aspect-[9/18] bg-black rounded-[3rem] p-2.5 ring-1 ring-white/15 shadow-[0_30px_80px_-20px_rgba(91,33,182,0.45)]">
                <div className="pointer-events-none absolute inset-0 z-20 rounded-[3rem] shadow-[inset_0_0_20px_rgba(255,255,255,0.1)]" />
                <div className="relative z-10 h-full w-full overflow-hidden rounded-[2.3rem] bg-black">
                    <video
                        src={videoSrc}
                        className="h-full w-full object-cover"
                        autoPlay
                        muted
                        loop
                        playsInline
                        aria-label="Video del equipo Loopin"
                    />
                </div>
            </div>
        </div>
    );
};

const TeamVisionSection = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const copyRef = useRef<HTMLDivElement>(null);
    const statsRef = useRef<HTMLDivElement>(null);
    const phoneRef = useRef<HTMLDivElement>(null);
    const [countersActive, setCountersActive] = useState(false);

    useEffect(() => {
        if (prefersReducedMotion() || isCompactLanding()) {
            setCountersActive(true);
            return;
        }

        const ctx = gsap.context(() => {
            const copy = copyRef.current;
            const stats = statsRef.current;
            const phone = phoneRef.current;
            if (!copy || !stats || !phone) return;

            const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

            if (isDesktop) {
                if (shouldDeferReveal(sectionRef.current)) {
                    gsap.set([copy, stats, phone], { opacity: 0, y: 28 });
                } else {
                    setCountersActive(true);
                }
                const tl = gsap.timeline({
                    scrollTrigger: onceInViewTrigger(sectionRef.current),
                    onComplete: () => setCountersActive(true),
                });

                tl.to(copy, {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.duration,
                    ease: SCROLL_REVEAL_EASE,
                }, 0);

                tl.to(stats, {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.durationShort,
                    ease: SCROLL_REVEAL_EASE,
                }, 0.28);

                tl.to(phone, {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.durationLong,
                    ease: SCROLL_REVEAL_EASE,
                }, 0.52);
            } else {
                if (shouldDeferReveal(copy)) {
                    gsap.set([copy, stats], { opacity: 0, y: 28 });
                } else {
                    setCountersActive(true);
                }
                if (shouldDeferReveal(phone)) {
                    gsap.set(phone, { opacity: 0, y: 28 });
                }

                const copyTl = gsap.timeline({
                    scrollTrigger: onceInViewTrigger(copy),
                });
                copyTl.to(copy, {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.duration,
                    ease: SCROLL_REVEAL_EASE,
                });
                copyTl.to(
                    stats,
                    {
                        opacity: 1,
                        y: 0,
                        duration: SCROLL_REVEAL.durationShort,
                        ease: SCROLL_REVEAL_EASE,
                        onComplete: () => setCountersActive(true),
                    },
                    0.28
                );

                gsap.timeline({
                    scrollTrigger: onceInViewTrigger(phone),
                }).to(phone, {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.durationLong,
                    ease: SCROLL_REVEAL_EASE,
                });
            }
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <Section
            id="nosotros"
            variant="transparent"
            padding="none"
            className="!min-h-0 sm:!min-h-0 pt-16 sm:pt-20 md:pt-24 lg:pt-28 pb-16 sm:pb-20 md:pb-24 lg:pb-28 overflow-hidden"
        >
            <div
                ref={sectionRef}
                className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8 xl:gap-10"
            >
                <div className="relative z-10 order-1 flex flex-col justify-center lg:col-span-6 xl:col-span-5">
                    <div ref={copyRef}>
                        <h2 className="text-4xl font-bold leading-[1.1] tracking-tight text-[var(--black)] md:text-5xl lg:text-[3.25rem]">
                            Nuestro equipo{" "}
                            <span
                                className="bg-clip-text text-transparent"
                                style={{
                                    backgroundImage: "var(--lp-gradient-brand)",
                                }}
                            >
                                y visión
                            </span>
                        </h2>

                        <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--gray-600)] md:text-lg">
                            Un equipo de 10 personas unidas para{" "}
                            <span className="font-medium text-[var(--black)]">
                                ayudar a los comercios a crecer
                            </span>
                            . Así nació{" "}
                            <span className="font-semibold text-[var(--violet)]">
                                Loopin
                            </span>
                            : fidelización simple, pensada para potenciar tus
                            ventas en Argentina.
                        </p>
                    </div>

                    <div
                        ref={statsRef}
                        className="mt-10 grid grid-cols-3 gap-3 sm:gap-5"
                    >
                        {STATS.map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-2xl bg-[var(--lp-brand-50)]/80 px-3 py-4 sm:px-4 sm:py-5 ring-1 ring-[var(--violet)]/10"
                            >
                                <AnimatedCounter
                                    value={stat.value}
                                    duration={2.2}
                                    active={countersActive}
                                    className="block text-2xl font-bold tracking-tight text-[var(--violet)] sm:text-3xl md:text-4xl"
                                />
                                <span className="mt-1.5 block text-xs font-medium uppercase leading-snug tracking-wide text-[var(--gray-500)]">
                                    {stat.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    ref={phoneRef}
                    className="relative order-2 flex items-center justify-center lg:col-span-6 xl:col-span-7 lg:justify-end"
                >
                    <PhoneMockup videoSrc="/video-1.mp4" />
                </div>
            </div>
        </Section>
    );
};

export default TeamVisionSection;
