"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Users, Star, Gift, ArrowRight, Settings } from "lucide-react";
import Button from "./Button";
import useWhp from "./hooks/useWhp";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

const About = () => {
    const { sendMessage } = useWhp();
    const sectionRef = useRef<HTMLDivElement>(null);
    const step0Ref = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const introRef = useRef<HTMLParagraphElement>(null);
    const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
    const closingTextRef = useRef<HTMLParagraphElement>(null);
    const ctaRef = useRef<HTMLDivElement>(null);

    const cardsData = [
        {
            icon: Users,
            title: "Registro simple de tus clientes",
            description: "Tus clientes se registran en segundos y comienzan a sumar puntos desde su primera compra. Todo de forma fácil, rápida y sin complicaciones para ellos ni para vos."
        },
        {
            icon: Star,
            title: "Cada compra suma puntos",
            description: "Por cada venta en tu comercio, el cliente acumula puntos automáticamente en su cuenta Loopin. Cuanto más frecuente compra en tu negocio, más puntos gana y más cerca está de sus recompensas."
        },
        {
            icon: Gift,
            title: "Canje de recompensas fácil",
            description: "Tus clientes canjean sus puntos por premios, descuentos o beneficios exclusivos que vos definís para tu comercio. Ellos obtienen un incentivo real por su lealtad, y vos lográs que vuelvan felices por más."
        }
    ];

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Estado inicial: todos los elementos ocultos
            gsap.set(titleRef.current, {
                opacity: 0,
                y: 30,
                filter: "blur(4px)"
            });

            gsap.set(introRef.current, {
                opacity: 0,
                y: 20
            });

            // Paso 0 con estado inicial muy suave (igual que el resto)
            gsap.set(step0Ref.current, {
                opacity: 0,
                y: 20 // Movimiento más sutil, igual que intro y closing
            });

            // Cards con estado inicial
            cardsRef.current.forEach((card) => {
                if (card) {
                    gsap.set(card, {
                        opacity: 0,
                        y: 30,
                        scale: 0.96
                    });
                }
            });

            gsap.set(closingTextRef.current, {
                opacity: 0,
                y: 20
            });

            gsap.set(ctaRef.current, {
                opacity: 0,
                y: 20,
                scale: 0.95
            });

            // Timeline principal moderna y rápida
            const mainTimeline = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 85%",
                    once: true,
                    toggleActions: "play none none none"
                }
            });

            // 1. Título principal - Suave y natural
            mainTimeline.to(titleRef.current, {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.7,
                ease: "power2.out"
            }, 0);

            // 2. Texto introductorio - Flujo natural
            mainTimeline.to(introRef.current, {
                opacity: 1,
                y: 0,
                duration: 0.6,
                ease: "power2.out"
            }, 0.2);

            // 3. Bloque "Paso 0" - Animación suave y natural, integrada perfectamente
            mainTimeline.to(step0Ref.current, {
                opacity: 1,
                y: 0,
                duration: 0.6, // Misma duración que intro para consistencia
                ease: "power2.out" // Mismo easing que el resto
            }, 0.4); // Timing más cercano al intro para flujo continuo

            // 4. Cards con stagger suave
            mainTimeline.to(cardsRef.current.filter(Boolean), {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.6,
                ease: "power2.out",
                stagger: {
                    amount: 0.3,
                    from: "start"
                }
            }, 0.8);

            // 5. Texto de cierre - Flujo continuo
            mainTimeline.to(closingTextRef.current, {
                opacity: 1,
                y: 0,
                duration: 0.6,
                ease: "power2.out"
            }, 1.3);

            // 6. Botón CTA - Final natural
            mainTimeline.to(ctaRef.current, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.6,
                ease: "power2.out"
            }, 1.5);

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const addToCardsRef = (el: HTMLDivElement | null) => {
        if (el && !cardsRef.current.includes(el)) {
            cardsRef.current.push(el);
        }
    };

    return (
        <section
            ref={sectionRef}
            className="w-full relative min-h-screen md:h-screen py-12 px-4 flex flex-col justify-center items-center overflow-hidden snap-start"
            id="about"
        >
            <div className="w-full max-w-6xl mx-auto flex flex-col items-center justify-center h-full">

                {/* --- Header Block --- */}
                <div className="text-center mb-8 max-w-3xl shrink-0">
                    <h2 ref={titleRef} className="text-3xl md:text-5xl font-bold text-[var(--black)] tracking-tight mb-3">
                        Fidelizar nunca fue <span className="text-[var(--violet)]">tan simple</span>
                    </h2>
                    <p ref={introRef} className="text-lg text-[var(--black)] font-normal leading-relaxed">
                        Un sistema diseñado para ser intuitivo, automático y efectivo desde el primer día.
                    </p>
                </div>

                {/* --- Step 0 (Hero Step) --- */}
                <div
                    ref={step0Ref}
                    className="mb-6 md:mb-10 max-w-5xl w-full bg-[var(--black)] border border-[var(--violet)]/20 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start text-center md:text-left gap-6 shadow-2xl shadow-[var(--violet)]/10 transition-all duration-300 hover:scale-[1.01] hover:shadow-[var(--violet)]/20 shrink-0 relative overflow-hidden group"
                >
                    {/* Background Glow */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--violet)]/20 blur-[100px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2 opacity-50 group-hover:opacity-70 transition-opacity duration-500"></div>

                    <div className="bg-gradient-to-br from-[var(--violet)] to-[var(--rose)] p-4 rounded-xl shadow-lg shadow-[var(--violet)]/30 shrink-0 transform -rotate-3 transition-transform duration-300 group-hover:rotate-0 relative z-10 text-white">
                        <Settings size={32} strokeWidth={1.5} />
                    </div>
                    <div className="relative z-10 w-full">
                        <div className="inline-block mb-2">
                            <span className="text-white/90 font-bold tracking-wider text-[10px] md:text-xs uppercase bg-white/10 px-2 py-1 rounded-md border border-white/10 backdrop-blur-md">
                                Paso 0 – Configuración del comercio
                            </span>
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold text-white mb-2">
                            Configurá tu cuenta en 3 minutos
                        </h3>
                        <p className="text-sm md:text-base text-gray-300 leading-relaxed max-w-3xl">
                            Creá tu cuenta Loopin y tu programa de puntos en 3 minutos.
                            Personalizá los puntos y recompensas a tu medida, sin necesidad de conocimientos técnicos.
                        </p>
                    </div>
                </div>

                {/* --- Cards Grid --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full max-w-6xl mb-8 md:mb-12 shrink-0">
                    {cardsData.map((card, index) => (
                        <div
                            key={index}
                            ref={addToCardsRef}
                            className="flex flex-col items-center text-center"
                        >
                            <div className="group w-full h-full flex flex-col items-center text-center p-6 rounded-2xl transition-all duration-300 ease-out border border-[var(--violet)]/10 bg-[var(--violet)]/5 shadow-lg shadow-[var(--violet)]/5 hover:border-transparent hover:bg-transparent hover:scale-[1.0] hover:shadow-none">
                                {/* Icon */}
                                <div className="mb-4 text-[var(--violet)] transition-all duration-300 group-hover:text-[var(--gray-400)] group-hover:scale-95 group-hover:translate-y-1">
                                    <card.icon size={44} strokeWidth={1.5} />
                                </div>

                                {/* Content */}
                                <h3 className="text-lg md:text-xl font-bold text-[var(--black)] mb-3 transition-colors group-hover:text-[var(--black)]/80">
                                    {card.title}
                                </h3>
                                <p className="text-[var(--gray-600)] text-sm md:text-base leading-relaxed max-w-xs mx-auto opacity-100 group-hover:opacity-80 transition-opacity">
                                    {card.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* --- Closing Text --- */}
                <div className="mb-6 text-center max-w-4xl px-4 shrink-0">
                    <p
                        ref={closingTextRef}
                        className="text-lg md:text-xl text-[var(--black)] font-medium leading-relaxed"
                    >
                        Con Loopin, un programa de lealtad completo se implementa en minutos:
                        <br className="hidden md:block" />
                        <span className="text-[var(--violet)]"> cada compra suma, cada cliente vuelve y tu negocio crece.</span>
                    </p>
                </div>

                {/* --- CTA --- */}
                <div ref={ctaRef} className="flex flex-col items-center shrink-0">
                    <Button
                        variant="primary"
                        size="md"
                        icon={ArrowRight}
                        iconPosition="right"
                        className="!bg-[var(--violet)] !bg-none hover:bg-[var(--violet)]/90 text-white shadow-xl shadow-[var(--violet)]/25 !border-none"
                        onClick={() => sendMessage()}
                    >
                        Empezar ahora
                    </Button>
                </div>

            </div>
        </section>
    );
};

export default About;