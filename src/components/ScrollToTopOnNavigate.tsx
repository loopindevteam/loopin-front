"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Scroll window (and desktop main panel, if present) to top on route change. */
export default function ScrollToTopOnNavigate() {
    const pathname = usePathname();

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });

        const main = document.querySelector<HTMLElement>(
            "main[data-scroll-root], [data-scroll-root]"
        );
        if (main) {
            main.scrollTo({ top: 0, left: 0, behavior: "auto" });
        }
    }, [pathname]);

    return null;
}
