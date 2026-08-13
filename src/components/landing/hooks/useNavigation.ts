import { useState, useEffect, useCallback } from "react";
import { navLinks, NAV_SCROLL_OFFSET } from "@/utils/navbar.utils";

/** Prefiere la sección visible del client; ignora ids duplicados del shell RSC. */
function getSectionElement(sectionId: string): HTMLElement | null {
    const nodes = document.querySelectorAll<HTMLElement>(
        `#${CSS.escape(sectionId)}`
    );
    for (const el of nodes) {
        if (el.closest(".landing-static-shell")) continue;
        return el;
    }
    return nodes[0] ?? null;
}

function scrollToTarget(sectionId: string) {
    const element = getSectionElement(sectionId);
    if (!element) return;

    const lenis = window.__loopinLenis;
    if (lenis) {
        lenis.scrollTo(element, { offset: -NAV_SCROLL_OFFSET });
        return;
    }

    const top =
        element.getBoundingClientRect().top + window.scrollY - NAV_SCROLL_OFFSET;
    window.scrollTo({ top, behavior: "smooth" });
}

export const useNavigation = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeSectionId, setActiveSectionId] = useState("inicio");

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const sectionIds = navLinks.map((l) => l.sectionId);
        const elements = sectionIds
            .map((id) => getSectionElement(id))
            .filter((el): el is HTMLElement => Boolean(el));

        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort(
                        (a, b) =>
                            (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0)
                    );
                const top = visible[0]?.target;
                if (top?.id) {
                    setActiveSectionId(top.id);
                }
            },
            {
                root: null,
                rootMargin: `-${NAV_SCROLL_OFFSET}px 0px -45% 0px`,
                threshold: [0.15, 0.35, 0.55],
            }
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    const scrollToSection = useCallback((sectionId: string) => {
        setIsMenuOpen(false);
        window.setTimeout(() => {
            scrollToTarget(sectionId);
        }, 150);
    }, []);

    const toggleMenu = () => {
        setIsMenuOpen((open) => !open);
    };

    const closeMenu = () => {
        setIsMenuOpen(false);
    };

    return {
        isScrolled,
        isMenuOpen,
        setIsMenuOpen,
        activeSectionId,
        scrollToSection,
        toggleMenu,
        closeMenu,
    };
};
