"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import LoadingScreen from "./LoadingScreen";

const InitialLoadingScreen = () => {
    const isHydrated = useIsHydrated();
    const pathname = usePathname();
    const isHomeRoute = pathname === "/";
    const [homeLoaderDone, setHomeLoaderDone] = useState(false);

    useEffect(() => {
        if (!isHydrated || !isHomeRoute) return;

        setHomeLoaderDone(false);
        const loadingTimer = setTimeout(() => {
            setHomeLoaderDone(true);
        }, 2500);

        return () => clearTimeout(loadingTimer);
    }, [pathname, isHydrated, isHomeRoute]);

    if (!isHydrated || !isHomeRoute || homeLoaderDone) return null;

    return <LoadingScreen />;
};

export default InitialLoadingScreen;
