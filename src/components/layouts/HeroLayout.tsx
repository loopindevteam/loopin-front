"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useScrollCollapse } from "@/hooks/useScrollCollapse";

interface HeroLayoutProps {
    children: ReactNode;
    className?: string;
    /** Disable collapse (rare). Default true — cliente standard. */
    collapseOnScroll?: boolean;
    /**
     * Fondo del hero. Default: gradient Loopin.
     * En páginas de comercio/credencial pasar `var(--commerce-gradient)`.
     */
    background?: string;
}

/**
 * Cliente hero shell: fixed to viewport on mobile + collapses on scroll.
 * Uses fixed (not sticky) because page heroes sit in short `md:hidden` wrappers
 * that would trap sticky and scroll away with the parent.
 * Wrap optional blocks with `data-hero-expand` so they hide when collapsed.
 */
export default function HeroLayout({
    children,
    className = "",
    collapseOnScroll = true,
    background = "var(--lp-gradient-brand, var(--violet))",
}: HeroLayoutProps) {
    const { progress, expanded } = useScrollCollapse(140);
    const p = collapseOnScroll ? progress : 0;
    const shellRef = useRef<HTMLElement>(null);
    const [spacerHeight, setSpacerHeight] = useState(160);

    // Generous top inset so "Volver" / avatar aren't flush with the status bar.
    const paddingTop = 2.25 - p * 0.85;
    const paddingBottom = 1.5 - p * 0.6;
    const gap = 1.125 - p * 0.55;

    // Observe shell size once — ResizeObserver covers collapse/expand + content.
    // Do NOT depend on `p`/`children` (re-running sync every scroll/render caused
    // Maximum update depth with setSpacerHeight).
    useEffect(() => {
        const el = shellRef.current;
        if (!el || typeof ResizeObserver === "undefined") return;

        const sync = () => {
            const next = Math.ceil(el.getBoundingClientRect().height);
            setSpacerHeight((prev) => (prev === next ? prev : next));
        };

        sync();
        const ro = new ResizeObserver(sync);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    return (
        <>
            {/* Mobile: fixed to viewport so it survives short parent wrappers */}
            <section
                ref={shellRef}
                data-hero-collapsed={collapseOnScroll && !expanded ? "true" : undefined}
                className={`fixed top-0 right-0 left-0 z-40 flex w-full flex-col items-center justify-center rounded-b-4xl px-5 shadow-[0_8px_24px_rgba(0,0,0,0.18)] md:static md:z-auto md:mb-5 ${className}`}
                style={{
                    background,
                    paddingTop: `calc(env(safe-area-inset-top, 0px) + ${paddingTop}rem)`,
                    paddingBottom: `${paddingBottom}rem`,
                    gap: `${Math.max(0.35, gap)}rem`,
                }}
            >
                {children}
            </section>
            {/* Reserves layout space under the fixed hero (mobile only) */}
            <div
                className="shrink-0 md:hidden"
                style={{ height: spacerHeight }}
                aria-hidden
            />
        </>
    );
}
