"use client";

import { type ReactNode, useCallback, useEffect, useRef } from "react";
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

const FALLBACK_EXPANDED_PX = 160;
const FALLBACK_COLLAPSED_PX = 96;
const SCROLL_RANGE = 180;

/**
 * Cliente hero shell: fixed to viewport on mobile + collapses on scroll.
 * Visual shrink follows `--hero-p` continuously; hysteresis only for chrome
 * (fav / pointer-events). Spacer interpolates between cached heights.
 */
export default function HeroLayout({
    children,
    className = "",
    collapseOnScroll = true,
    background = "var(--lp-gradient-brand, var(--violet))",
}: HeroLayoutProps) {
    const shellRef = useRef<HTMLElement>(null);
    const spacerRef = useRef<HTMLDivElement>(null);
    const heightsRef = useRef({
        expanded: FALLBACK_EXPANDED_PX,
        collapsed: FALLBACK_COLLAPSED_PX,
    });

    const syncHeightVars = useCallback(() => {
        const { expanded, collapsed } = heightsRef.current;
        const exp = `${expanded}px`;
        const col = `${collapsed}px`;
        shellRef.current?.style.setProperty("--hero-exp-h", exp);
        shellRef.current?.style.setProperty("--hero-col-h", col);
        spacerRef.current?.style.setProperty("--hero-exp-h", exp);
        spacerRef.current?.style.setProperty("--hero-col-h", col);
    }, []);

    const setProgressVars = useCallback(
        (p: number) => {
            const value = collapseOnScroll ? String(p) : "0";
            shellRef.current?.style.setProperty("--hero-p", value);
            spacerRef.current?.style.setProperty("--hero-p", value);
        },
        [collapseOnScroll]
    );

    const onProgress = useCallback(
        (p: number) => {
            setProgressVars(p);
        },
        [setProgressVars]
    );

    const { expanded } = useScrollCollapse(SCROLL_RANGE, onProgress);
    const isExpanded = !collapseOnScroll || expanded;

    // Sample full height while mostly expanded (progress near 0).
    useEffect(() => {
        if (!isExpanded) return;
        const el = shellRef.current;
        if (!el || typeof ResizeObserver === "undefined") return;

        const sync = () => {
            const p = Number(el.style.getPropertyValue("--hero-p") || "0");
            if (p > 0.12) return;
            const next = Math.ceil(el.getBoundingClientRect().height);
            if (next <= 0 || next === heightsRef.current.expanded) return;
            heightsRef.current.expanded = next;
            syncHeightVars();
        };

        sync();
        const ro = new ResizeObserver(sync);
        ro.observe(el);
        return () => ro.disconnect();
    }, [isExpanded, syncHeightVars]);

    // Sample compact height after chrome collapses.
    useEffect(() => {
        if (isExpanded) return;
        const el = shellRef.current;
        if (!el) return;

        const t = window.setTimeout(() => {
            const next = Math.ceil(el.getBoundingClientRect().height);
            if (next <= 0) return;
            heightsRef.current.collapsed = next;
            syncHeightVars();
        }, 80);

        return () => window.clearTimeout(t);
    }, [isExpanded, syncHeightVars]);

    useEffect(() => {
        syncHeightVars();
        setProgressVars(collapseOnScroll ? 0 : 0);
    }, [collapseOnScroll, syncHeightVars, setProgressVars]);

    return (
        <>
            <section
                ref={shellRef}
                data-hero-collapsed={collapseOnScroll && !isExpanded ? "true" : undefined}
                className={`fixed top-0 right-0 left-0 z-40 flex w-full flex-col items-center justify-center rounded-b-4xl px-5 shadow-[0_8px_24px_rgba(0,0,0,0.18)] md:static md:z-auto md:mb-5 ${className}`}
                style={{
                    background,
                    paddingTop:
                        "calc(env(safe-area-inset-top, 0px) + (2.25rem - (var(--hero-p, 0) * 0.85rem)))",
                    paddingBottom: "calc(1.5rem - (var(--hero-p, 0) * 0.6rem))",
                    gap: "max(0.35rem, calc(1.125rem - (var(--hero-p, 0) * 0.55rem)))",
                }}
            >
                {children}
            </section>
            <div
                ref={spacerRef}
                className="shrink-0 md:hidden"
                style={{
                    // Follows scroll progress between cached heights (no layout fight).
                    height:
                        "calc(var(--hero-exp-h, 160px) - (var(--hero-exp-h, 160px) - var(--hero-col-h, 96px)) * var(--hero-p, 0))",
                }}
                aria-hidden
            />
        </>
    );
}
