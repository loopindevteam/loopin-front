"use client";

import { Instagram } from "lucide-react";
// import { useNavigation } from "../landing/hooks/useNavigation";
import Image from "next/image";
import { useEffect, useRef } from "react";
// import { navLinks } from "@/utils/navbar.utils";
import { FaTiktok } from "react-icons/fa";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
    // const { scrollToSection } = useNavigation();

    const iconRefs = useRef<(HTMLAnchorElement | null)[]>([]);

    const socialLinks = [
        {
            Icon: Instagram,
            href: "https://instagram.com/loopin_app",
            label: "Instagram"
        },
        {
            Icon: FaTiktok,
            href: "https://tiktok.com/@loopin_app",
            label: "TikTok"
        }
    ];

    useEffect(() => {
        const validRefs = iconRefs.current.filter(Boolean) as HTMLAnchorElement[];
        
        if (validRefs.length > 0) {
            const ctx = gsap.context(() => {
                // Establecer estado inicial
                gsap.set(validRefs, {
                    opacity: 0,
                    y: 20,
                    scale: 0.85,
                    filter: "blur(6px)",
                });

                // Timeline con animación única al entrar en viewport
                const mainTimeline = gsap.timeline({
                    scrollTrigger: {
                        trigger: validRefs[0],
                        start: "top 85%",
                        once: true, // Se ejecuta solo una vez
                        toggleActions: "play none none none" // Play al entrar, no reverse
                    }
                });

                // Animación hacia estado visible
                mainTimeline.to(validRefs, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: "blur(0px)",
                    duration: 1,
                    stagger: 0.12,
                    ease: "power3.out"
                }, 0);
            });

            return () => ctx.revert();
        }
    }, []);
    

    return (
        <footer className="relative bg-[var(--black)] z-10" id="contacto">
            <div className="py-20 px-4 sm:px-6 md:px-8 lg:px-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-center justify-center gap-12">
                        <div className="flex items-center justify-center flex-col">
                            <div className="mb-6">
                                <Image
                                    width={120}
                                    height={120}
                                    src="/logos/logo-white.svg"
                                    alt="Loopin Logo"
                                    className="h-10 sm:h-12 md:h-14 w-auto"
                                />
                            </div>
                            <p className="text-gray-400 mb-8 leading-relaxed max-w-md text-center">
                                La plataforma que conecta comercios con clientes a través de un sistema de puntos inteligente que premia la lealtad.
                            </p>
                            <div className="flex space-x-6">
                                {socialLinks.map(({ Icon, href, label }, index) => (
                                <a
                                    key={index}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    ref={(el) => {
                                        if (el) {
                                            iconRefs.current[index] = el;
                                        }
                                    }}
                                    aria-label={label}
                                    className="
                                        group relative w-12 h-12 rounded-xl
                                        flex items-center justify-center

                                        bg-gradient-to-br
                                        from-violet-500/20 via-violet-400/10 to-rose-400/20

                                        backdrop-blur-md
                                        border border-white/20

                                        shadow-[0_8px_30px_-10px_rgba(124,58,237,0.45)]

                                        transition-all duration-300 ease-out
                                        hover:scale-110
                                        hover:shadow-[0_18px_45px_-10px_rgba(236,72,153,0.45)]
                                        
                                        opacity-100
                                    "
                                >
                                    {/* Glow suave */}
                                    <span
                                        className="
                                            pointer-events-none absolute inset-0 rounded-xl
                                            bg-gradient-to-br from-violet-400/30 to-rose-400/30
                                            opacity-0 blur-xl
                                            transition-opacity duration-300
                                            group-hover:opacity-100
                                        "
                                    />

                                    {/* Icono */}
                                    <Icon
                                        size={20}
                                        className="relative z-10 text-white drop-shadow-sm"
                                    />
                                </a>
                                ))}
                            </div>
                        </div>

                        {/* <div>
                            <h4 className="font-bold text-white mb-6 text-lg">
                                Enlaces rápidos
                            </h4>
                            <ul className="space-y-4">
                                {navLinks.map((item) => (
                                    <li key={item.sectionId}>
                                        <button
                                            onClick={() => scrollToSection(item.sectionId)}
                                            className="text-gray-400 hover:text-white transition-colors duration-300 text-left"
                                        >
                                            {item.label}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-bold text-white mb-6 text-lg">Contacto</h4>
                            <ul className="space-y-4">
                                <li>
                                    <a href="#" className="text-gray-400 hover:text-white transition-colors duration-300">
                                        Términos de uso
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-gray-400 hover:text-white transition-colors duration-300">
                                        Política de privacidad
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-gray-400 hover:text-white transition-colors duration-300">
                                        Soporte
                                    </a>
                                </li>
                            </ul>
                        </div> */}
                    </div>
                </div>
            </div>

            {/* Full width border line */}
            <div className="border-t border-[var(--violet)]/70">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center flex flex-col items-center justify-center gap-2">
                        <p className="text-gray-400 text-xs md:text-sm">
                            © 2025 Loopin. Todos los derechos reservados.
                        </p>
                        <p className="text-gray-400 text-xs md:text-sm">Powered by <a className="text-[var(--violet)]" href="https://gentiomkt.com" target="_blank" rel="noopener noreferrer">Gentio</a></p>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer;