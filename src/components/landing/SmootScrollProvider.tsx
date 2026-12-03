"use client";

import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollProviderProps {
    children: React.ReactNode;
}

declare global {
    interface Window {
        __loopinLenis?: Lenis;
    }
}

function prefersReducedMotion(): boolean {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function SmoothScrollProvider({
    children,
}: SmoothScrollProviderProps) {
    useEffect(() => {
        const finePointer = window.matchMedia("(pointer: fine)").matches;
        const desktop = window.matchMedia("(min-width: 768px)").matches;
        if (prefersReducedMotion() || !finePointer || !desktop) {
            return;
        }

        const lenis = new Lenis({
            duration: 1.3,
            smoothWheel: true,
            easing: (t) => 1 - Math.pow(1 - t, 4),
        });

        window.__loopinLenis = lenis;
        lenis.on("scroll", ScrollTrigger.update);

        const onTick = (time: number) => {
            lenis.raf(time * 1000);
        };

        gsap.ticker.add(onTick);
        gsap.ticker.lagSmoothing(0);
        ScrollTrigger.refresh();

        return () => {
            gsap.ticker.remove(onTick);
            gsap.ticker.lagSmoothing(500, 33);
            if (window.__loopinLenis === lenis) {
                delete window.__loopinLenis;
            }
            lenis.destroy();
            ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
        };
    }, []);

    return <>{children}</>;
}
