import { useEffect, useState } from "react";

export function useAnimatedModal(isOpen: boolean, onClose: () => void, duration = 300) {
    const [isMounted, setIsMounted] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsMounted(true);
            setIsClosing(false);
        } else if (isMounted && !isClosing) {
            setIsClosing(true);
            window.setTimeout(() => {
                setIsMounted(false);
                setIsClosing(false);
            }, duration);
        }
        // No cleanup del timeout: al pasar isClosing a true el efecto se re-ejecuta y limpiar el timer impediría desmontar.
    }, [isOpen, isMounted, isClosing, duration]);

    const handleClose = () => {
        if (!isClosing) {
            onClose(); // Esto hará que isOpen se vuelva false, activando el useEffect
        }
    };

    const isVisible = isMounted && !isClosing;

    return { isMounted, isClosing, handleClose, isVisible };
}