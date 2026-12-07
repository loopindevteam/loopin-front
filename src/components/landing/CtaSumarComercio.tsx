"use client";

import React, { Suspense, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Clock, Sparkles, Store } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Section from "./Section";
import Button from "@/components/ui/buttons/Button";
import LandingPlansSkeleton from "./LandingPlansSkeleton";
import { useEncargadoRegisterNavigation } from "@/hooks/register/encargado/useEncargadoRegisterNavigation";
import type { BillingPlan } from "@/types/domain/billing";
import { LANDING_PLANS_FALLBACK } from "@/lib/landing/plansFallback";
import {
    isCompactLanding,
    onceInViewTrigger,
    prefersReducedMotion,
    shouldDeferReveal,
    SCROLL_REVEAL,
    SCROLL_REVEAL_EASE,
} from "./hooks/scrollReveal";

gsap.registerPlugin(ScrollTrigger);

const LandingPricingRow = dynamic(() => import("./LandingPricingRow"), {
    ssr: true,
    loading: () => <LandingPlansSkeleton />,
});

const TRUST_POINTS = [
    { icon: Clock, label: "Setup guiado en minutos" },
    { icon: Sparkles, label: "Empezás hoy, sin fricción" },
    { icon: Store, label: "Registro de encargado en minutos" },
] as const;

interface CtaSumarComercioProps {
    plans?: BillingPlan[];
}

const CtaSumarComercio = ({
    plans = LANDING_PLANS_FALLBACK,
}: CtaSumarComercioProps) => {
    const { goToStep1 } = useEncargadoRegisterNavigation();

    const contentRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const pointsRef = useRef<HTMLUListElement>(null);
    const plansRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (prefersReducedMotion() || isCompactLanding()) return;

        const ctx = gsap.context(() => {
            if (!contentRef.current) return;

            const steps = [
                titleRef.current,
                textRef.current,
                pointsRef.current,
                plansRef.current,
                buttonRef.current,
            ].filter(Boolean);

            if (steps.length === 0) return;

            if (shouldDeferReveal(contentRef.current)) {
                gsap.set(steps, { opacity: 0, y: 28 });
            }

            const tl = gsap.timeline({
                scrollTrigger: onceInViewTrigger(contentRef.current),
            });

            tl.to(steps, {
                opacity: 1,
                y: 0,
                duration: SCROLL_REVEAL.duration,
                stagger: SCROLL_REVEAL.stagger,
                ease: SCROLL_REVEAL_EASE,
            });
        }, contentRef);

        return () => ctx.revert();
    }, []);

    const safePlans = plans.length > 0 ? plans : LANDING_PLANS_FALLBACK;

    return (
        <Section
            id="sumar-comercio"
            variant="transparent"
            padding="lg"
            className="relative overflow-hidden !min-h-0 sm:!min-h-0"
        >
            <div
                className="absolute inset-0"
                style={{ background: "var(--lp-gradient-brand)" }}
                aria-hidden
            />
            <div
                className="absolute inset-0 overflow-hidden pointer-events-none"
                aria-hidden
            >
                <div
                    className="absolute -top-24 -left-16 w-[55%] h-[55%] blur-3xl opacity-50"
                    style={{
                        background:
                            "radial-gradient(circle, rgba(255,255,255,0.22) 0%, transparent 70%)",
                    }}
                />
                <div
                    className="absolute -bottom-28 -right-10 w-[60%] h-[60%] blur-3xl opacity-60"
                    style={{
                        background:
                            "radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)",
                    }}
                />
            </div>

            <div
                ref={contentRef}
                className="relative z-10 flex flex-col items-center text-center gap-6 md:gap-8 max-w-6xl mx-auto py-4 md:py-8"
            >
                <h2
                    ref={titleRef}
                    className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight"
                >
                    Sumá tu comercio a Loopin
                </h2>

                <p
                    ref={textRef}
                    className="text-base sm:text-lg md:text-xl text-white/85 leading-relaxed max-w-2xl"
                >
                    Activá fidelización en minutos. Registrate y sumá tu
                    negocio a la red.
                </p>

                <ul
                    ref={pointsRef}
                    className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4 text-sm sm:text-base text-white/90"
                >
                    {TRUST_POINTS.map(({ icon: Icon, label }) => (
                        <li
                            key={label}
                            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-sm"
                        >
                            <Icon
                                className="w-4 h-4 text-white shrink-0"
                                strokeWidth={2}
                                aria-hidden
                            />
                            <span>{label}</span>
                        </li>
                    ))}
                </ul>

                <div ref={plansRef} className="w-full pt-2">
                    <Suspense fallback={<LandingPlansSkeleton />}>
                        <LandingPricingRow
                            plans={safePlans}
                            onSelectPlan={goToStep1}
                        />
                    </Suspense>
                </div>

                <div ref={buttonRef} className="pt-2">
                    <Button
                        type="button"
                        variant="cta"
                        rounded="full"
                        size="lg"
                        icon={ArrowRight}
                        iconPosition="right"
                        onClick={goToStep1}
                        className="px-8 py-3.5 !bg-white ![background-image:none] !text-[var(--lp-brand-950)] hover:!bg-white/95 shadow-xl hover:!scale-105 border-transparent"
                    >
                        Quiero sumar mi comercio
                    </Button>
                </div>
            </div>
        </Section>
    );
};

export default CtaSumarComercio;
