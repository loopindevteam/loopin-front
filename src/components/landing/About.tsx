"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Users, Star, Gift, ArrowRight, Settings, type LucideIcon } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import { useEncargadoRegisterNavigation } from "@/hooks/register/encargado/useEncargadoRegisterNavigation";
import {
    isCompactLanding,
    onceInViewTrigger,
    prefersReducedMotion,
    SCROLL_REVEAL,
    SCROLL_REVEAL_EASE,
    scrollRevealStart,
    shouldDeferReveal,
} from "./hooks/scrollReveal";

gsap.registerPlugin(ScrollTrigger);

type Step = {
    step: string;
    label: string;
    title: string;
    description: string;
    icon: LucideIcon;
    featured?: boolean;
};

const STEPS: Step[] = [
    {
        step: "0",
        label: "Configuración",
        title: "Configurá tu cuenta en 3 minutos",
        description:
            "Creá tu programa de puntos y recompensas a tu medida, sin conocimientos técnicos.",
        icon: Settings,
    },
    {
        step: "01",
        label: "Registro",
        title: "Registro simple de tus clientes",
        description:
            "Se registran en segundos y suman puntos desde la primera compra.",
        icon: Users,
    },
    {
        step: "02",
        label: "Acumulación",
        title: "Cada compra suma puntos",
        description:
            "Por cada venta, los puntos se acreditan solos en su cuenta Loopin.",
        icon: Star,
    },
    {
        step: "03",
        label: "Canje",
        title: "Canje de recompensas fácil",
        description:
            "Canjean puntos por premios y descuentos que vos definís.",
        icon: Gift,
    },
];

const TRACK_CLASS =
    "pointer-events-none absolute left-1/2 top-3 bottom-3 z-0 w-px -translate-x-1/2 md:left-[6%] md:right-[6%] md:top-6 md:bottom-auto md:h-px md:w-auto md:translate-x-0";

const About = () => {
    const { goToStep1 } = useEncargadoRegisterNavigation();
    const sectionRef = useRef<HTMLElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const introRef = useRef<HTMLParagraphElement>(null);
    const lineBaseRef = useRef<HTMLDivElement>(null);
    const lineFillRef = useRef<HTMLDivElement>(null);
    const stepsRef = useRef<(HTMLLIElement | null)[]>([]);
    const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
    const iconRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
    const pulseRef = useRef<HTMLSpanElement>(null);
    const closingTextRef = useRef<HTMLParagraphElement>(null);
    const ctaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            const steps = stepsRef.current.filter(Boolean) as HTMLLIElement[];
            const nodes = nodeRefs.current.filter(Boolean) as HTMLDivElement[];
            const contents = contentRefs.current.filter(Boolean) as HTMLDivElement[];
            const isDesktop = window.matchMedia("(min-width: 768px)").matches;

            if (prefersReducedMotion() || isCompactLanding()) {
                gsap.set(
                    [
                        titleRef.current,
                        introRef.current,
                        lineBaseRef.current,
                        lineFillRef.current,
                        ...steps,
                        ...nodes,
                        ...contents,
                        closingTextRef.current,
                        ctaRef.current,
                    ].filter(Boolean),
                    { opacity: 1, y: 0, scale: 1, filter: "none", scaleX: 1, scaleY: 1 }
                );
                if (pulseRef.current) gsap.set(pulseRef.current, { opacity: 0 });
                return;
            }

            // Fracción (0-1) de cada nodo a lo largo del track, medida en el DOM
            // para que la línea llegue exactamente al centro de cada paso.
            const getNodeFractions = () => {
                const track = lineBaseRef.current;
                if (!track || nodes.length === 0) return nodes.map(() => 0);
                const trackRect = track.getBoundingClientRect();
                return nodes.map((node) => {
                    const r = node.getBoundingClientRect();
                    if (isDesktop) {
                        return trackRect.width
                            ? (r.left + r.width / 2 - trackRect.left) / trackRect.width
                            : 0;
                    }
                    return trackRect.height
                        ? (r.top + r.height / 2 - trackRect.top) / trackRect.height
                        : 0;
                });
            };

            const axisProp = isDesktop ? "scaleX" : "scaleY";
            const entranceFractions = getNodeFractions();
            const firstFraction = entranceFractions[0] ?? 0;

            if (shouldDeferReveal(titleRef.current)) {
                gsap.set(titleRef.current, { opacity: 0, y: 20, filter: "blur(4px)" });
                gsap.set(introRef.current, { opacity: 0, y: 12 });
            }
            if (lineBaseRef.current && shouldDeferReveal(lineBaseRef.current)) {
                gsap.set(lineBaseRef.current, { opacity: 0 });
                gsap.set(lineFillRef.current, {
                    scaleX: isDesktop ? 0 : 1,
                    scaleY: isDesktop ? 1 : 0,
                    opacity: 1,
                    transformOrigin: isDesktop ? "left center" : "top center",
                });
            }
            steps.forEach((step, i) => {
                if (!shouldDeferReveal(step)) return;
                gsap.set(step, { opacity: 0, y: 18 });
                if (nodes[i]) gsap.set(nodes[i], { scale: 0.7, opacity: 0 });
                if (contents[i]) gsap.set(contents[i], { opacity: 0, y: 8 });
            });
            if (pulseRef.current) gsap.set(pulseRef.current, { scale: 1, opacity: 0 });
            const closingTrigger = closingTextRef.current ?? ctaRef.current;
            if (shouldDeferReveal(closingTrigger)) {
                gsap.set(closingTextRef.current, { opacity: 0, y: 12 });
                gsap.set(ctaRef.current, { opacity: 0, y: 10, scale: 0.97 });
            }

            const startSpotlightLoop = () => {
                const fractions = getNodeFractions();

                // Escala base estable para el ciclo
                gsap.set(steps, { scale: 1, transformOrigin: "center top" });
                gsap.set(nodes, { scale: 1 });

                const loop = gsap.timeline({ repeat: -1, defaults: { ease: "power2.inOut" } });

                steps.forEach((step, i) => {
                    const node = nodes[i];
                    const content = contents[i];
                    const featured = i === 0;
                    const targetFraction = fractions[i] ?? (i + 0.5) / steps.length;

                    // La línea avanza hasta este paso
                    loop.to(lineFillRef.current, {
                        [axisProp]: targetFraction,
                        duration: 0.9,
                    }, ">");

                    // Activar este paso
                    loop.to(step, { scale: 1.05, duration: 0.5 }, "<0.15");
                    loop.to(node, { scale: featured ? 1.18 : 1.14, duration: 0.5 }, "<");
                    loop.add(() => {
                        nodes.forEach((n, j) => n.classList.toggle("is-active", j === i));
                        contents.forEach((c, j) => c?.classList.toggle("is-active", j === i));
                    }, "<");

                    if (featured && pulseRef.current) {
                        loop.fromTo(
                            pulseRef.current,
                            { scale: 1, opacity: 0.55 },
                            { scale: 1.6, opacity: 0, duration: 0.9, ease: "sine.out" },
                            "<"
                        );
                    }

                    // Hold agrandado
                    loop.to({}, { duration: 1 });

                    // Volver a reposo
                    loop.to(step, { scale: 1, duration: 0.45 });
                    loop.to(node, { scale: 1, duration: 0.45 }, "<");
                    loop.add(() => {
                        node?.classList.remove("is-active");
                        content?.classList.remove("is-active");
                    }, "<");
                });

                // Retraer la línea de vuelta al primer paso para reiniciar el ciclo
                loop.to(lineFillRef.current, {
                    [axisProp]: fractions[0] ?? 0,
                    duration: 1,
                }, "+=0.3");
            };

            // Header: solo cuando el título está bien entrado al viewport
            const headerTl = gsap.timeline({
                scrollTrigger: onceInViewTrigger(titleRef.current),
            });
            headerTl.to(titleRef.current, {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: SCROLL_REVEAL.duration,
                ease: SCROLL_REVEAL_EASE,
            }, 0);
            headerTl.to(introRef.current, {
                opacity: 1,
                y: 0,
                duration: SCROLL_REVEAL.durationShort,
                ease: SCROLL_REVEAL_EASE,
            }, 0.2);

            // Track + cada paso con su propio trigger (no anima off-screen)
            let revealedSteps = 0;
            const maybeStartLoop = () => {
                revealedSteps += 1;
                if (revealedSteps >= steps.length) startSpotlightLoop();
            };

            if (lineBaseRef.current) {
                gsap.timeline({
                    scrollTrigger: onceInViewTrigger(
                        lineBaseRef.current,
                        scrollRevealStart()
                    ),
                }).to(lineBaseRef.current, {
                    opacity: 1,
                    duration: SCROLL_REVEAL.durationShort,
                    ease: SCROLL_REVEAL_EASE,
                });
            }

            steps.forEach((step, i) => {
                const node = nodes[i];
                const content = contents[i];
                const fraction = entranceFractions[i] ?? firstFraction;

                const stepTl = gsap.timeline({
                    scrollTrigger: onceInViewTrigger(step),
                    onComplete: maybeStartLoop,
                });

                if (i === 0 && lineFillRef.current) {
                    stepTl.to(lineFillRef.current, {
                        [axisProp]: fraction,
                        duration: SCROLL_REVEAL.duration,
                        ease: "power2.inOut",
                    }, 0);
                } else if (lineFillRef.current) {
                    stepTl.to(lineFillRef.current, {
                        [axisProp]: fraction,
                        duration: SCROLL_REVEAL.durationShort,
                        ease: "power2.inOut",
                    }, 0);
                }

                stepTl.to(step, {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.duration,
                    ease: SCROLL_REVEAL_EASE,
                }, 0.05);

                if (node) {
                    stepTl.to(node, {
                        scale: 1,
                        opacity: 1,
                        duration: SCROLL_REVEAL.durationShort,
                        ease: "back.out(1.4)",
                    }, 0.12);
                }

                if (content) {
                    stepTl.to(content, {
                        opacity: 1,
                        y: 0,
                        duration: SCROLL_REVEAL.durationShort,
                        ease: SCROLL_REVEAL_EASE,
                    }, 0.22);
                }
            });

            const closingTl = gsap.timeline({
                scrollTrigger: onceInViewTrigger(
                    closingTextRef.current ?? ctaRef.current
                ),
            });
            closingTl.to(closingTextRef.current, {
                opacity: 1,
                y: 0,
                duration: SCROLL_REVEAL.duration,
                ease: SCROLL_REVEAL_EASE,
            }, 0);
            closingTl.to(ctaRef.current, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: SCROLL_REVEAL.durationShort,
                ease: SCROLL_REVEAL_EASE,
            }, 0.22);
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            ref={sectionRef}
            id="about"
            className="relative w-full overflow-hidden px-4 py-16 md:py-24 lg:py-28"
        >
            <div className="mx-auto flex w-full max-w-6xl flex-col items-center">
                <header className="mb-12 max-w-3xl text-center md:mb-16">
                    <h2
                        ref={titleRef}
                        className="mb-3 text-3xl font-bold tracking-tight text-[var(--black)] opacity-0 md:text-5xl"
                    >
                        Fidelizar nunca fue{" "}
                        <span className="text-[var(--violet)]">tan simple</span>
                    </h2>
                    <p
                        ref={introRef}
                        className="text-base leading-relaxed text-[var(--gray-600)] opacity-0 md:text-lg"
                    >
                        Un sistema diseñado para ser intuitivo, automático y efectivo desde el primer día.
                    </p>
                </header>

                <div className="relative mb-12 w-full max-w-6xl md:mb-16">
                    {/* Track base (muted) */}
                    <div
                        ref={lineBaseRef}
                        aria-hidden
                        className={`${TRACK_CLASS} bg-[var(--violet)]/15 opacity-0`}
                    />
                    {/* Track fill (grows step by step) */}
                    <div
                        ref={lineFillRef}
                        aria-hidden
                        className={`${TRACK_CLASS} origin-top bg-[var(--violet)] md:origin-left`}
                    />

                    <ol className="relative z-10 flex flex-col gap-10 md:flex-row md:items-start md:gap-0">
                        {STEPS.map((item, index) => {
                            const Icon = item.icon;
                            const featured = Boolean(item.featured);

                            return (
                                <li
                                    key={item.step}
                                    ref={(el) => {
                                        stepsRef.current[index] = el;
                                    }}
                                    className="relative flex flex-1 flex-col items-center gap-4 text-center opacity-0 md:gap-0 md:px-3"
                                >
                                    <div
                                        ref={(el) => {
                                            nodeRefs.current[index] = el;
                                        }}
                                        className={`relative z-10 flex shrink-0 items-center justify-center rounded-full border-2 opacity-0 transition-[box-shadow,border-color] duration-300
                                            ${featured
                                                ? "h-11 w-11 border-transparent text-white shadow-lg shadow-[var(--violet)]/30 md:h-12 md:w-12"
                                                : "h-11 w-11 border-[var(--violet)]/25 bg-white text-[var(--violet)] md:h-12 md:w-12 [&.is-active]:border-[var(--violet)] [&.is-active]:shadow-md [&.is-active]:shadow-[var(--violet)]/20"
                                            }`}
                                        style={
                                            featured
                                                ? { background: "var(--lp-gradient-brand)" }
                                                : undefined
                                        }
                                    >
                                        {featured && (
                                            <span
                                                ref={pulseRef}
                                                aria-hidden
                                                className="pointer-events-none absolute inset-0 rounded-full opacity-0"
                                                style={{ background: "var(--lp-gradient-brand)" }}
                                            />
                                        )}
                                        <span
                                            ref={(el) => {
                                                iconRefs.current[index] = el;
                                            }}
                                            className="relative z-10 inline-flex"
                                        >
                                            <Icon size={featured ? 20 : 18} strokeWidth={1.6} />
                                        </span>
                                    </div>

                                    <div
                                        ref={(el) => {
                                            contentRefs.current[index] = el;
                                        }}
                                        className={`relative z-10 flex min-w-0 flex-1 flex-col rounded-2xl border bg-white px-4 py-4 text-center opacity-0 transition-colors duration-300 md:mt-6 md:w-full md:min-h-[13.5rem] md:justify-center md:px-5 md:py-5
                                            ${featured
                                                ? "border-[var(--violet)]/10 [&.is-active]:border-[var(--violet)]/25 [&.is-active]:bg-[color-mix(in_srgb,var(--violet)_6%,white)]"
                                                : "border-transparent [&.is-active]:border-[var(--violet)]/20 [&.is-active]:bg-[color-mix(in_srgb,var(--violet)_5%,white)]"
                                            }`}
                                    >
                                        <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--violet)]">
                                            Paso {item.step}
                                            <span className="text-[var(--violet)]/40 md:hidden">
                                                {" "}·{" "}
                                            </span>
                                            <span className="text-[var(--gray-400)] md:hidden">
                                                {item.label}
                                            </span>
                                        </p>

                                        <h3 className="mb-2 text-base font-bold leading-snug tracking-tight text-[var(--black)] md:text-lg">
                                            {item.title}
                                        </h3>

                                        <p className="text-sm leading-relaxed text-[var(--gray-600)] md:mx-auto md:max-w-[14rem]">
                                            {item.description}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </div>

                <div className="mb-8 max-w-3xl px-2 text-center">
                    <p
                        ref={closingTextRef}
                        className="text-base font-medium leading-relaxed text-[var(--black)] opacity-0 md:text-xl"
                    >
                        Con Loopin, un programa de lealtad completo se implementa en minutos:{" "}
                        <span className="text-[var(--violet)]">
                            cada compra suma, cada cliente vuelve y tu negocio crece.
                        </span>
                    </p>
                </div>

                <div ref={ctaRef} className="flex flex-col items-center opacity-0">
                    <Button
                        variant="cta"
                        rounded="full"
                        size="md"
                        icon={ArrowRight}
                        iconPosition="right"
                        className="shadow-xl shadow-[var(--violet)]/25"
                        onClick={goToStep1}
                    >
                        Empezar ahora
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default About;
