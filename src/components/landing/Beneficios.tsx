"use client";

import React, { useRef, useEffect } from "react";
import { Repeat, BarChart3, TrendingUp } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// --- Reusable VisualSquare Component ---
interface VisualSquareProps {
    icon?: React.ElementType;
    variant?: "violet" | "rose" | "image";
    className?: string;
    index?: number;
    imageSrc?: string;
}

const VisualSquare: React.FC<VisualSquareProps> = ({
    icon: Icon,
    variant = "violet",
    className = "",
    index = 0,
    imageSrc
}) => {
    const squareRef = useRef<HTMLDivElement>(null);
    const iconRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            if (variant !== 'image' && iconRef.current) {
                gsap.to(iconRef.current, {
                    y: -5,
                    scale: 1.05,
                    rotation: variant === 'violet' ? 5 : -5,
                    duration: 2,
                    repeat: -1,
                    yoyo: true,
                    ease: "sine.inOut",
                    delay: index * 0.2
                });
            }
        }, squareRef);

        return () => ctx.revert();
    }, [index, variant]);

    const isViolet = variant === "violet";
    const isImage = variant === "image";

    // Container Logic - Unified Max Width
    // Making it responsive but constrained to match text width
    const containerClasses = `
        relative group flex items-center justify-center
        w-full aspect-square mx-auto
        transition-all duration-700 ease-out
        overflow-hidden
        rounded-[2rem]
        ${!isImage
            ? 'hover:scale-[1.02] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]'
            : 'hover:scale-[1.01] shadow-lg'
        }
    `;

    // Background Logic
    const bgClasses = isImage
        ? ""
        : isViolet
            ? "bg-gradient-to-br from-violet-50 to-violet-100/50 border border-violet-100"
            : "bg-gradient-to-br from-rose-50 to-rose-100/50 border border-rose-100";

    return (
        <div
            ref={squareRef}
            className={`${containerClasses} ${bgClasses} ${className}`}
        >
            {isImage && imageSrc ? (
                <>
                    <div
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105 group-hover:rotate-[0.5deg]"
                        style={{ backgroundImage: `url(${imageSrc})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-40" />
                    <div className="absolute inset-0 bg-violet-900/10 mix-blend-overlay" />
                </>
            ) : (
                <>
                    <div className={`
                        absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4
                        rounded-full blur-3xl opacity-40
                        ${isViolet ? "bg-violet-300/30" : "bg-rose-300/30"}
                    `} />
                    <div
                        ref={iconRef}
                        className={`
                            relative z-10 p-3 md:p-6 rounded-2xl
                            ${isViolet
                                ? "bg-white text-[var(--violet)] shadow-violet-100"
                                : "bg-white text-[var(--rose)] shadow-rose-100"
                            }
                            shadow-xl
                        `}
                    >
                        {Icon && <Icon className="w-9 h-9 md:w-12 md:h-12" strokeWidth={1.5} />}
                    </div>
                </>
            )}
        </div>
    );
};

// --- Main Beneficios Component ---

const Beneficios = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const headerTitleRef = useRef<HTMLHeadingElement>(null);
    const headerParagraphRef = useRef<HTMLParagraphElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const benefitRowRefs = useRef<(HTMLDivElement | null)[]>([]);

    const benefitsData = [
        {
            title: "Clientes que vuelven con más frecuencia",
            description: "Aumentá la frecuencia de visitas: convertí compras aisladas en clientes habituales gracias a las recompensas. Un buen programa de fidelización logra que cada cliente vuelva y compre más.",
            icon: Repeat,
            variant: "violet" as const,
        },
        {
            title: "Datos valiosos para tu negocio",
            description: "Accedé a estadísticas de consumo, comportamiento y preferencias para tomar mejores decisiones. Conocé quiénes vuelven, con qué frecuencia y qué prefieren comprar.",
            icon: BarChart3,
            variant: "rose" as const,
        },
        {
            title: "Más ingresos y ventas",
            description: "Generá más ingresos potenciando la lealtad. Con Loopin, más clientes fieles se traducen en tickets más altos y más ventas.",
            icon: TrendingUp,
            variant: "violet" as const,
        },
        {
            // Secondary Block Integrated
            title: "Clientes más felices y fidelizados",
            description: "Tus clientes también obtienen valor: acumulan puntos en cada compra, reciben regalos en su cumpleaños, descuentos personalizados y sorpresas exclusivas. Esto los motiva a elegirte sobre la competencia y genera una conexión emocional con tu marca. Vos elegís qué darle a tus clientes.",
            variant: "image" as const,
            imageSrc: "/imgs/cliente.jpg"
        }
    ];

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Establecer estados iniciales del header
            gsap.set([headerTitleRef.current, headerParagraphRef.current], {
                opacity: 0,
                y: 20
            });

            // Timeline para el header
            const headerTimeline = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 85%",
                    once: true,
                    toggleActions: "play none none none"
                }
            });

            // Animación del título del header
            headerTimeline.to(headerTitleRef.current, {
                y: 0,
                opacity: 1,
                duration: 0.7,
                ease: "power2.out"
            }, 0);

            // Animación del párrafo del header
            headerTimeline.to(headerParagraphRef.current, {
                y: 0,
                opacity: 1,
                duration: 0.6,
                ease: "power2.out"
            }, 0.2);

            // Cada fila tiene su propio ScrollTrigger para aparecer con scroll
            benefitRowRefs.current.forEach((rowRef, index) => {
                if (!rowRef) return;

                const visualCell = rowRef.querySelector('.benefit-visual') as HTMLElement;
                const textCell = rowRef.querySelector('.benefit-text') as HTMLElement;

                // Estado inicial de cada fila
                if (visualCell) {
                    gsap.set(visualCell, {
                        x: index % 2 === 0 ? -50 : 50,
                        opacity: 0,
                        scale: 0.95
                    });
                }

                if (textCell) {
                    gsap.set(textCell, {
                        x: index % 2 === 0 ? 50 : -50,
                        opacity: 0
                    });
                }

                // Timeline individual para cada fila que se activa con scroll
                const rowTimeline = gsap.timeline({
                    scrollTrigger: {
                        trigger: rowRef,
                        start: "top 80%", // Se activa cuando la fila está al 80% del viewport
                        once: true,
                        toggleActions: "play none none none"
                    }
                });

                // Animación de la celda visual
                if (visualCell) {
                    rowTimeline.to(visualCell, {
                        x: 0,
                        opacity: 1,
                        scale: 1,
                        duration: 0.7,
                        ease: "power2.out"
                    }, 0);
                }

                // Animación de la celda de texto (ligeramente después)
                if (textCell) {
                    rowTimeline.to(textCell, {
                        x: 0,
                        opacity: 1,
                        duration: 0.6,
                        ease: "power2.out"
                    }, 0.1); // Pequeño delay para efecto cascada
                }
            });

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const MAX_WIDTH_CLASS = "max-w-[400px] lg:max-w-[440px]";

    return (
        <section ref={sectionRef} className="w-full relative py-20 md:py-32 overflow-hidden bg-transparent" id="beneficios">

            {/* Contenedor invisible que limita el ancho */}
            <div className="w-full max-w-5xl mx-auto px-6 md:px-8">
                
                {/* Header: Logo, Texto, Párrafo */}
                <div className="flex flex-col items-center text-center mb-16 md:mb-20">
                    {/* Logo */}
                    {/* <div ref={logoRef} className="mb-6">
                        <Image
                            src="/logos/isologo.svg"
                            alt="Loopin Logo"
                            width={120}
                            height={120}
                            className="w-24 h-24 md:w-32 md:h-32"
                        />
                    </div> */}

                    {/* Título */}
                    <h2 ref={headerTitleRef} className="text-3xl md:text-4xl lg:text-5xl font-bold text-[var(--black)] leading-tight mb-4">
                        Beneficios para tu <span className="text-[var(--violet)]">comercio</span>
                    </h2>

                    {/* Párrafo */}
                    <p ref={headerParagraphRef} className="text-lg md:text-xl text-[var(--gray-600)] max-w-2xl mx-auto leading-relaxed">
                        Todo lo que necesitás para que tus clientes vuelvan y compren más.
                    </p>
                </div>

                {/* 2️⃣ GRID DE CONTENIDO (SIMETRÍA ESTRICTA) */}
                <div className="relative mb-24">
                    {/* Marco Sutil "Underline Envolvente" - Adjusted size to fit content nicely */}
                    <div className="hidden md:block absolute -inset-8 border border-[var(--violet)]/10 rounded-[3rem] pointer-events-none" />

                    <div ref={contentRef} className="flex flex-col gap-16 md:gap-24">


                        {benefitsData.map((item, index) => {
                            const isEvenRow = index % 2 !== 0;

                            // Visual Cell Classes
                            // If isEven (Row 2, 4, etc / Indices 1, 3): Text Left (Order 1), Visual Right (Order 2)
                            // If !isEven (Row 1, 3, etc / Indices 0, 2): Visual Left (Order 1), Text Right (Order 2)

                            return (
                                <div
                                    key={index}
                                    ref={(el) => {
                                        benefitRowRefs.current[index] = el;
                                    }}
                                    className="grid grid-cols-1 md:grid-cols-2 items-center"
                                >

                                    {/* Visual Cell */}
                                    <div className={`benefit-visual benefit-cell flex justify-center p-4 md:p-8 ${isEvenRow ? 'md:order-2' : 'md:order-1'}`}>
                                        <div className={`w-full ${MAX_WIDTH_CLASS}`}>
                                            <VisualSquare
                                                icon={item.icon}
                                                variant={item.variant}
                                                index={index}
                                                imageSrc={item.imageSrc}
                                            />
                                        </div>
                                    </div>

                                    {/* Text Cell */}
                                    <div className={`benefit-text benefit-cell flex justify-center p-4 md:p-8 ${isEvenRow ? 'md:order-1' : 'md:order-2'}`}>
                                        <div className={`w-full ${MAX_WIDTH_CLASS} flex flex-col justify-center ${index % 2 === 0 ? 'text-left' : 'text-right'} md:text-left h-full`}>
                                            <h3 className="text-3xl md:text-4xl font-bold text-[var(--black)] mb-6">
                                                {item.title}
                                            </h3>
                                            <p className="text-lg text-[var(--gray-600)] leading-relaxed text-balance">
                                                {item.description}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                    </div>
                </div>
            </div>
        </section>
    );
};

export default Beneficios;