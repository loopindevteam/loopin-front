"use client";

import { Instagram } from "lucide-react";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { useEffect, useRef } from "react";
import { FaTiktok } from "react-icons/fa";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
    isCompactLanding,
    prefersReducedMotion,
    shouldDeferReveal,
    SCROLL_REVEAL,
    SCROLL_REVEAL_EASE,
} from "./hooks/scrollReveal";

gsap.registerPlugin(ScrollTrigger);

/** Al final de página el bloque no llega al 50% del viewport; disparar al entrar. */
const FOOTER_START = "top 92%";

const SOCIAL_LINKS = [
    {
        Icon: Instagram,
        href: "https://instagram.com/loopin_app",
        label: "Instagram",
    },
    {
        Icon: FaTiktok,
        href: "https://tiktok.com/@loopin_app",
        label: "TikTok",
    },
] as const;

const Footer = () => {
    const footerRef = useRef<HTMLElement>(null);
    const logoRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const iconsRef = useRef<HTMLDivElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);
    const iconRefs = useRef<(HTMLAnchorElement | null)[]>([]);

    useEffect(() => {
        if (prefersReducedMotion() || isCompactLanding()) return;
        if (!footerRef.current) return;

        const ctx = gsap.context(() => {
            const logo = logoRef.current;
            const text = textRef.current;
            const iconsWrap = iconsRef.current;
            const bottom = bottomRef.current;
            const icons = iconRefs.current.filter(Boolean) as HTMLAnchorElement[];

            const blocks = [logo, text, iconsWrap, bottom].filter(Boolean);
            if (shouldDeferReveal(footerRef.current, FOOTER_START)) {
                gsap.set(blocks, { opacity: 0, y: 22 });
                if (icons.length > 0) {
                    gsap.set(icons, { opacity: 0, y: 14, scale: 0.9 });
                }
            }

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: footerRef.current,
                    start: FOOTER_START,
                    once: true,
                    toggleActions: "play none none none",
                },
            });

            if (logo) {
                tl.to(
                    logo,
                    {
                        opacity: 1,
                        y: 0,
                        duration: SCROLL_REVEAL.duration,
                        ease: SCROLL_REVEAL_EASE,
                    },
                    0
                );
            }

            if (text) {
                tl.to(
                    text,
                    {
                        opacity: 1,
                        y: 0,
                        duration: SCROLL_REVEAL.durationShort,
                        ease: SCROLL_REVEAL_EASE,
                    },
                    0.22
                );
            }

            if (iconsWrap) {
                tl.to(
                    iconsWrap,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.35,
                        ease: SCROLL_REVEAL_EASE,
                    },
                    0.4
                );
            }

            if (icons.length > 0) {
                tl.to(
                    icons,
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        duration: SCROLL_REVEAL.durationShort,
                        stagger: SCROLL_REVEAL.staggerTight,
                        ease: "power3.out",
                    },
                    0.48
                );
            }

            if (bottom) {
                tl.to(
                    bottom,
                    {
                        opacity: 1,
                        y: 0,
                        duration: SCROLL_REVEAL.durationShort,
                        ease: SCROLL_REVEAL_EASE,
                    },
                    0.75
                );
            }
        }, footerRef);

        return () => ctx.revert();
    }, []);

    return (
        <footer
            ref={footerRef}
            className="relative bg-[var(--black)] z-10"
            id="contacto"
        >
            <div className="py-20 px-4 sm:px-6 md:px-8 lg:px-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-center justify-center gap-12">
                        <div className="flex items-center justify-center flex-col">
                            <div ref={logoRef} className="mb-6">
                                <Image
                                    width={120}
                                    height={120}
                                    sizes={IMAGE_SIZES.footerLogo}
                                    src="/logos/logo-white.svg"
                                    alt="Loopin Logo"
                                    className="h-10 sm:h-12 md:h-14 w-auto"
                                />
                            </div>
                            <p
                                ref={textRef}
                                className="text-gray-400 mb-8 leading-relaxed max-w-md text-center"
                            >
                                La plataforma que conecta comercios con clientes
                                a través de un sistema de puntos inteligente que
                                premia la lealtad.
                            </p>
                            <div ref={iconsRef} className="flex space-x-6">
                                {SOCIAL_LINKS.map(
                                    ({ Icon, href, label }, index) => (
                                        <a
                                            key={label}
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            ref={(el) => {
                                                iconRefs.current[index] = el;
                                            }}
                                            aria-label={label}
                                            className="
                                        group relative w-12 h-12 rounded-xl
                                        flex items-center justify-center

                                        bg-white/10
                                        backdrop-blur-md
                                        border border-white/20

                                        shadow-[0_8px_30px_-10px_rgba(0,0,0,0.35)]

                                        transition-all duration-300 ease-out
                                        hover:scale-110
                                        hover:shadow-[0_18px_45px_-10px_rgba(0,0,0,0.45)]
                                    "
                                        >
                                            <span
                                                className="
                                            pointer-events-none absolute inset-0 rounded-xl
                                            opacity-0 blur-xl
                                            transition-opacity duration-300
                                            group-hover:opacity-100
                                        "
                                                style={{
                                                    background:
                                                        "var(--lp-gradient-brand)",
                                                }}
                                            />

                                            <Icon
                                                size={20}
                                                className="relative z-10 text-white drop-shadow-sm"
                                            />
                                        </a>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div
                ref={bottomRef}
                className="border-t border-[var(--violet)]/70"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center flex flex-col items-center justify-center gap-2">
                        <p className="text-gray-400 text-xs md:text-sm">
                            © {new Date().getFullYear()} Loopin. Todos los
                            derechos reservados.
                        </p>
                        <p className="text-gray-400 text-xs md:text-sm">
                            Powered by{" "}
                            <a
                                className="text-[var(--violet)]"
                                href="https://gentiomkt.com"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Gentio
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
