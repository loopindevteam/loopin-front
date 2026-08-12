"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { useNavigation } from "../landing/hooks/useNavigation";
import AnimatedLogo from "./AnimatedLogo";
import Button from "@/components/ui/buttons/Button";
import Link from "next/link";
import useWhp from "./hooks/useWhp";
import { FaWhatsapp } from "react-icons/fa";
import { useAnimatedLogo } from "@/hooks/useAnimatedLogo";
import { navLinks } from "@/utils/navbar.utils";
import MenuButtonNav from "./MenuButtonNav";
import { useEncargadoRegisterNavigation } from "@/hooks/register/encargado/useEncargadoRegisterNavigation";

const NAV_CONTAINER_VARIANTS = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.1
        }
    }
};

const NAV_ITEM_VARIANTS = {
    hidden: { x: -20, opacity: 0 },
    visible: {
        x: 0,
        opacity: 1,
        transition: {
            type: "spring",
            stiffness: 100,
            damping: 20,
            mass: 1
        }
    }
};

const Navbar = () => {
    const {
        scrollToSection,
        isScrolled,
        isMenuOpen,
        toggleMenu,
        closeMenu,
        activeSectionId,
    } = useNavigation();
    const { sendMessage } = useWhp();
    const { goToStep1 } = useEncargadoRegisterNavigation();

    const { showNav, handleAnimationComplete } = useAnimatedLogo({
        animationDelay: 0,
    });

    return (
        <m.nav
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0 }}
            className={`fixed top-0 w-full z-[100] transition-all duration-500 ease-in-out px-4 sm:px-6 lg:px-8 ${isScrolled || isMenuOpen ? "bg-[var(--white)] border-b border-[var(--violet-50)] shadow-sm" : "bg-transparent"}`}
        >
            <div className="max-w-7xl mx-auto h-20  z-[1000]">
                <div className="flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between md:justify-normal h-full w-full">
                    {/* 1. Left: Logo */}
                    <div className="flex justify-start">
                        <button
                            type="button"
                            className="cursor-pointer border-0 bg-transparent p-0"
                            onClick={() => scrollToSection("inicio")}
                            aria-label="Ir al inicio"
                        >
                            <AnimatedLogo
                                animate={false}
                                className="relative w-24 sm:w-28 md:w-32 h-auto"
                                onAnimationComplete={handleAnimationComplete}
                            />
                        </button>
                    </div>

                    {/* 2. Center: Nav Links */}
                    <div className="hidden md:flex justify-center">
                        <m.div
                            className="flex items-center space-x-1 lg:space-x-2"
                            initial="hidden"
                            animate={showNav ? "visible" : "hidden"}
                            variants={NAV_CONTAINER_VARIANTS}
                        >
                            {navLinks.map((item) => {
                                const isActive = activeSectionId === item.sectionId;
                                return (
                                <m.a
                                    key={item.sectionId}
                                    variants={NAV_ITEM_VARIANTS}
                                    href={item.href}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        scrollToSection(item.sectionId);
                                    }}
                                    aria-current={isActive ? "true" : undefined}
                                    className={`px-3 lg:px-4 py-2 text-sm font-medium transition-colors relative group cursor-pointer ${
                                        isActive
                                            ? "text-[var(--violet)]"
                                            : "text-[var(--gray-600)] hover:text-[var(--violet)]"
                                    }`}
                                >
                                    {item.label}
                                    <span
                                        className={`absolute bottom-1 left-1/2 h-0.5 bg-[var(--violet)] transition-all duration-300 -translate-x-1/2 ${
                                            isActive
                                                ? "w-1/2 opacity-100"
                                                : "w-0 opacity-0 group-hover:w-1/2 group-hover:opacity-100"
                                        }`}
                                    />
                                </m.a>
                                );
                            })}
                        </m.div>
                    </div>

                    {/* 3. Right: Action Buttons (Desktop) / Menu (Mobile) */}
                    <div className="flex justify-end items-center gap-4">
                        {/* Desktop Actions */}
                        <m.div
                            className="hidden md:flex items-center gap-3"
                            initial={{ opacity: 0, x: -10 }}
                            animate={showNav ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                            transition={{ delay: 0.6, duration: 0.5 }}
                        >
                            <Button
                                variant="light"
                                rounded="full"
                                size="sm"
                                onClick={sendMessage}
                                icon={FaWhatsapp}
                                className="px-6 py-2 font-semibold duration-300 transform !bg-[var(--lp-brand-100)] !text-[var(--lp-brand-950)] !border-transparent hover:!bg-[var(--lp-brand-200)]"
                            >
                                Contactanos
                            </Button>

                            <Link href="/login">
                                <Button
                                    variant="cta"
                                    rounded="full"
                                    size="sm"
                                    icon={ArrowRight}
                                    iconPosition="right"
                                    className="px-6 py-2 font-semibold duration-300 transform"
                                >
                                    Iniciar sesión
                                </Button>
                            </Link>
                        </m.div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden">
                            <button type="button"
                                onClick={toggleMenu}
                                className="p-2 rounded-md text-[var(--gray-600)] transition-colors duration-300 relative w-6 h-6 flex items-center justify-center"
                                aria-label="Menu"
                            >
                                <AnimatePresence mode="wait">
                                    {isMenuOpen ? (
                                        <m.div
                                            key="close"
                                            initial={{ opacity: 0, rotate: -90 }}
                                            animate={{ opacity: 1, rotate: 0 }}
                                            exit={{ opacity: 0, rotate: 90 }}
                                            transition={{ duration: 0.2, ease: "easeInOut" }}
                                            className="absolute"
                                        >
                                            <X size={24} />
                                        </m.div>
                                    ) : (
                                        <m.div
                                            key="menu"
                                            initial={{ opacity: 0, rotate: 90 }}
                                            animate={{ opacity: 1, rotate: 0 }}
                                            exit={{ opacity: 0, rotate: -90 }}
                                            transition={{ duration: 0.2, ease: "easeInOut" }}
                                            className="absolute"
                                        >
                                            <Menu size={24} />
                                        </m.div>
                                    )}
                                </AnimatePresence>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Overlay */}
            <AnimatePresence>
                {isMenuOpen && (
                    <m.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        onClick={closeMenu}
                        className="fixed top-20 left-0 right-0 bottom-0 bg-black/50 backdrop-blur-sm z-[90] md:hidden"
                    />
                )}
            </AnimatePresence>

            <MenuButtonNav
                isMenuOpen={isMenuOpen}
                navLinks={navLinks}
                scrollToSection={scrollToSection}
                sendMessage={sendMessage}
                onGoToStep1={goToStep1}
                activeSectionId={activeSectionId}
            />
        </m.nav>
    );
};

export default Navbar;