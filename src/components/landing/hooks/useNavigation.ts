import { useState, useEffect } from 'react';

export const useNavigation = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const scrollToSection = (sectionId: string) => {
        const element = document.getElementById(sectionId);
        if (element) {
            const elementPosition = element.offsetTop;
            const offset = 100;
            const offsetPosition = elementPosition - offset;
            
            // Cerrar el menú primero para que la animación comience
            setIsMenuOpen(false);
            
            // Esperar un momento para que la animación de cierre comience, luego hacer scroll
            setTimeout(() => {
                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }, 150);
        } else {
            // Si no encuentra el elemento, cerrar el menú de todas formas
            setIsMenuOpen(false);
        }
    };

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const closeMenu = () => {
        setIsMenuOpen(false);
    };

    return {
        isScrolled,
        isMenuOpen,
        setIsMenuOpen,
        scrollToSection,
        toggleMenu,
        closeMenu
    };
};