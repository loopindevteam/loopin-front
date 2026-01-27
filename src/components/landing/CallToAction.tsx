"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import Section from "./Section";
import Button from "../landing/Button";
import { ChevronDown, Mail } from "lucide-react";
import useWhp from "./hooks/useWhp";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

const CallToAction = () => {
    const router = useRouter();
    const { sendMessage } = useWhp({ message: "Hola! Quisiera agendar una demo." });
    
    const sectionRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const buttonsRef = useRef<HTMLDivElement>(null);
    const imageDesktopRef = useRef<HTMLDivElement>(null);
    const imageMobileRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Usar matchMedia para diferentes animaciones en mobile vs desktop
            const mm = gsap.matchMedia();
            
            // Establecer estados iniciales para desktop
            if (imageDesktopRef.current) {
                gsap.set(imageDesktopRef.current, {
                    opacity: 0,
                    scale: 0.95
                });
            }

            // Desktop: animaciones desde la izquierda
            mm.add("(min-width: 1024px)", () => {
                if (titleRef.current) {
                    gsap.set(titleRef.current, {
                        x: -120,
                        opacity: 0,
                        clipPath: "inset(0 100% 0 0)"
                    });
                }

                if (textRef.current) {
                    gsap.set(textRef.current, {
                        x: -120,
                        opacity: 0,
                        clipPath: "inset(0 100% 0 0)"
                    });
                }

                if (buttonsRef.current) {
                    gsap.set(buttonsRef.current, {
                        x: -120,
                        opacity: 0,
                        clipPath: "inset(0 100% 0 0)"
                    });
                }
            });

            // Mobile: animaciones desde arriba
            mm.add("(max-width: 1023px)", () => {
                if (titleRef.current) {
                    gsap.set(titleRef.current, {
                        y: -30,
                        opacity: 0
                    });
                }

                if (textRef.current) {
                    gsap.set(textRef.current, {
                        y: -30,
                        opacity: 0
                    });
                }

                if (buttonsRef.current) {
                    gsap.set(buttonsRef.current, {
                        y: -30,
                        opacity: 0
                    });
                }
            });

            if (imageMobileRef.current) {
                gsap.set(imageMobileRef.current, {
                    y: 50,
                    opacity: 0,
                    scale: 0.95
                });
            }

            // Timeline principal con animación única al entrar en viewport
            const mainTimeline = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 85%",
                    once: true,
                    toggleActions: "play none none none"
                }
            });

            // Animación imagen desktop
            if (imageDesktopRef.current) {
                mainTimeline.to(imageDesktopRef.current, {
                    opacity: 1,
                    scale: 1,
                    duration: 1.2,
                    ease: "power3.out"
                }, 0);
            }

            // Animaciones desktop (desde la izquierda)
            mm.add("(min-width: 1024px)", () => {
                if (titleRef.current) {
                    mainTimeline.to(titleRef.current, {
                        x: 0,
                        opacity: 1,
                        clipPath: "inset(0 0% 0 0)",
                        duration: 1.4,
                        ease: "power3.out"
                    }, 0.3);
                }

                if (textRef.current) {
                    mainTimeline.to(textRef.current, {
                        x: 0,
                        opacity: 1,
                        clipPath: "inset(0 0% 0 0)",
                        duration: 1.4,
                        ease: "power3.out"
                    }, 0.5);
                }

                if (buttonsRef.current) {
                    mainTimeline.to(buttonsRef.current, {
                        x: 0,
                        opacity: 1,
                        clipPath: "inset(0 0% 0 0)",
                        duration: 1.4,
                        ease: "power3.out"
                    }, 0.7);
                }
            });

            // Animaciones mobile (desde arriba, jerárquico)
            mm.add("(max-width: 1023px)", () => {
                if (titleRef.current) {
                    mainTimeline.to(titleRef.current, {
                        y: 0,
                        opacity: 1,
                        duration: 0.8,
                        ease: "power2.out"
                    }, 0.1);
                }

                if (textRef.current) {
                    mainTimeline.to(textRef.current, {
                        y: 0,
                        opacity: 1,
                        duration: 0.8,
                        ease: "power2.out"
                    }, 0.3);
                }

                if (buttonsRef.current) {
                    mainTimeline.to(buttonsRef.current, {
                        y: 0,
                        opacity: 1,
                        duration: 0.8,
                        ease: "power2.out"
                    }, 0.5);
                }
            });

            // Animación imagen mobile con efecto flotante
            if (imageMobileRef.current) {
                mainTimeline.to(imageMobileRef.current, {
                    y: 0,
                    opacity: 1,
                    scale: 1,
                    duration: 1.2,
                    ease: "power3.out"
                }, 0.7);

                // Efecto flotante continuo después de la animación inicial
                gsap.to(imageMobileRef.current, {
                    y: -10,
                    duration: 2.5,
                    repeat: -1,
                    yoyo: true,
                    ease: "sine.inOut",
                    delay: 2
                });
            }
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const modalOpen = () => {
        sendMessage();
    };

    const empezarAhora = () => {
        router.push("/register");
    };

    return (
        <Section 
            id="cta-section" 
            variant="transparent" 
            className="relative overflow-x-hidden overflow-y-visible min-h-screen flex items-center"
            padding="lg"
        >
            {/* Background moderno con gradientes y profundidad */}
            <div className="absolute inset-0 bg-[var(--violet)]"></div>
            
            {/* Capas de profundidad con blur */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Gradiente radial superior izquierda */}
                <div 
                    className="absolute top-0 left-0 w-[60%] h-[60%] blur-3xl"
                    style={{
                        background: 'radial-gradient(circle, rgba(232, 228, 255, 0.3) 0%, transparent 70%)'
                    }}
                ></div>
                
                {/* Gradiente radial inferior derecha */}
                <div 
                    className="absolute bottom-0 right-0 w-[70%] h-[70%] blur-3xl"
                    style={{
                        background: 'radial-gradient(circle, rgba(248, 165, 178, 0.4) 0%, transparent 70%)'
                    }}
                ></div>
                
                {/* Efectos de luz sutiles */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[var(--rose-100)]/10 rounded-full blur-[80px]"></div>
            </div>

            {/* Contenedor principal */}
            <div ref={sectionRef} className="relative z-10 w-full">
                {/* Layout: Mobile First (columna única) → Desktop (2 columnas compactas) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-center">
                    
                    {/* Columna izquierda - Imagen Desktop (centrada en ambos ejes) */}
                    <div className="order-1 lg:order-1 hidden lg:flex items-center justify-center h-full min-h-[500px] lg:min-h-[600px] xl:min-h-[700px] overflow-visible">
                        <div 
                            ref={imageDesktopRef}
                            className="flex items-center justify-center w-full h-full"
                        >
                            {/* Imagen centrada en ambos ejes */}
                            <Image
                                src="/imgs/mockup-cta.png"
                                alt="Loopin Dashboard"
                                width={1200}
                                height={800}
                                className="w-full h-auto max-h-[90vh] object-contain"
                                priority
                                style={{
                                    maxHeight: "90vh",
                                    height: "auto",
                                }}
                            />
                        </div>
                    </div>

                    {/* Columna derecha - Contenido (texto + botones) - Emerge desde la imagen */}
                    <div className="relative z-20 flex flex-col justify-center text-left order-1 lg:order-2 overflow-hidden">
                        <h2 
                            ref={titleRef}
                            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 md:mb-8 leading-tight"
                        >
                            Sumate a la nueva forma
                            <br />
                            de <span className="text-[var(--rose-100)]">fidelizar clientes</span>
                        </h2>
                        
                        <p 
                            ref={textRef}
                            className="text-lg md:text-xl text-white/90 mb-8 md:mb-10 leading-relaxed"
                        >
                            Convertí cada compra en un motivo para volver. Clientes más felices, más crecimiento para tu comercio<br />
                            <strong>más crecimiento para tu comercio</strong>
                        </p>

                        {/* Botones CTA */}
                        <div 
                            ref={buttonsRef}
                            className="flex flex-col sm:flex-row gap-3 sm:gap-4"
                        >
                            <Button
                                variant="white"
                                size="md"
                                icon={ChevronDown}
                                iconPosition="right"
                                className="w-full sm:w-auto"
                                onClick={empezarAhora}
                            >
                                Empezar ahora
                            </Button>
                            <Button
                                variant="outline-white"
                                size="md"
                                icon={Mail}
                                iconPosition="left"
                                className="w-full sm:w-auto"
                                onClick={modalOpen}
                            >
                                Agendar demo
                            </Button>
                        </div>
                    </div>


                    {/* Imagen Mobile (centrada, sin cortes) */}
                    <div className="relative order-2 lg:hidden flex items-center justify-center w-full py-8">
                        <div 
                            ref={imageMobileRef}
                            className="relative w-full max-w-md mx-auto"
                        >
                            <Image
                                src="/imgs/mockup-cta-mobile.png"
                                alt="Loopin Dashboard Mobile"
                                width={600}
                                height={800}
                                className="relative w-full h-auto object-contain"
                                priority
                            />
                        </div>
                    </div>
                </div>
            </div>

        </Section>
    );
};

export default CallToAction;