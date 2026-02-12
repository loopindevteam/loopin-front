"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import LoadingScreen from "./LoadingScreen";

const InitialLoadingScreen = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        // Asegurar que solo se ejecute en el cliente
        setIsMounted(true);
    }, []);

    useEffect(() => {
        // Si no está montado, no hacer nada
        if (!isMounted) return;

        // Si estamos en la página principal (/), mostrar la animación
        if (pathname === "/") {
            setIsLoading(true);

            // La animación del logo dura aproximadamente 2.35 segundos (1.0 + 0.4 + 0.15 + 0.8)
            // Añadimos un poco más de tiempo para que se vea completa: 2.5 segundos
            const loadingTimer = setTimeout(() => {
                setIsLoading(false);
            }, 2500);

            return () => clearTimeout(loadingTimer);
        } else {
            // Si no estamos en la página principal, ocultar inmediatamente
            setIsLoading(false);
        }
    }, [pathname, isMounted]);

    // No renderizar hasta que esté montado en el cliente
    if (!isMounted) return null;
    if (!isLoading) return null;

    return <LoadingScreen />;
};

export default InitialLoadingScreen;

