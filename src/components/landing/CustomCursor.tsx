"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const HOVER_SELECTOR =
    "a, button, [role='button'], input[type='submit'], input[type='button'], label[for], .cursor-pointer, [data-cursor='hover']";

const TEXT_SELECTOR = "input, textarea, select, [contenteditable='true']";

function canUseCustomCursor(): boolean {
    if (typeof window === "undefined") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (!window.matchMedia("(pointer: fine)").matches) return false;
    return true;
}

/**
 * Cursor brand (dot + ring) con lag GSAP. Solo desktop / pointer fine.
 */
export default function CustomCursor() {
    const rootRef = useRef<HTMLDivElement>(null);
    const dotRef = useRef<HTMLDivElement>(null);
    const ringRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        const dot = dotRef.current;
        const ring = ringRef.current;
        if (!root || !dot || !ring) return;
        if (!canUseCustomCursor()) return;

        root.classList.add("is-active");
        document.documentElement.classList.add("has-custom-cursor");

        gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });

        const xDot = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
        const yDot = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
        const xRing = gsap.quickTo(ring, "x", { duration: 0.35, ease: "power3" });
        const yRing = gsap.quickTo(ring, "y", { duration: 0.35, ease: "power3" });

        let hovering = false;
        let hidden = true;
        let started = false;

        const setHover = (next: boolean) => {
            if (hovering === next) return;
            hovering = next;
            gsap.to(ring, {
                scale: next ? 1.75 : 1,
                duration: 0.28,
                ease: "power2.out",
                overwrite: "auto",
            });
            gsap.to(dot, {
                scale: next ? 0.55 : 1,
                duration: 0.28,
                ease: "power2.out",
                overwrite: "auto",
            });
        };

        const setHidden = (next: boolean) => {
            if (hidden === next) return;
            hidden = next;
            gsap.to([dot, ring], {
                opacity: next ? 0 : 1,
                duration: 0.2,
                ease: "power2.out",
                overwrite: "auto",
            });
        };

        const onMove = (e: MouseEvent) => {
            xDot(e.clientX);
            yDot(e.clientY);
            xRing(e.clientX);
            yRing(e.clientY);

            if (!started) {
                started = true;
                setHidden(false);
            }

            const target = e.target as Element | null;
            if (!target?.closest) return;

            if (target.closest(TEXT_SELECTOR)) {
                setHidden(true);
                setHover(false);
                return;
            }

            setHidden(false);
            setHover(Boolean(target.closest(HOVER_SELECTOR)));
        };

        const onLeave = () => setHidden(true);
        const onEnter = () => {
            if (started) setHidden(false);
        };

        window.addEventListener("mousemove", onMove, { passive: true });
        document.documentElement.addEventListener("mouseleave", onLeave);
        document.documentElement.addEventListener("mouseenter", onEnter);

        return () => {
            window.removeEventListener("mousemove", onMove);
            document.documentElement.removeEventListener("mouseleave", onLeave);
            document.documentElement.removeEventListener("mouseenter", onEnter);
            document.documentElement.classList.remove("has-custom-cursor");
            root.classList.remove("is-active");
        };
    }, []);

    return (
        <div ref={rootRef} className="loopin-custom-cursor" aria-hidden>
            <div
                ref={dotRef}
                className="loopin-custom-cursor__dot absolute left-0 top-0 size-2 rounded-full bg-[var(--lp-coral-500)] will-change-transform"
            />
            <div
                ref={ringRef}
                className="loopin-custom-cursor__ring absolute left-0 top-0 size-9 rounded-full border border-[var(--lp-brand-500)]/60 will-change-transform"
            />
        </div>
    );
}
