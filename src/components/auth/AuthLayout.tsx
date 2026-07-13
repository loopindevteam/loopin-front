"use client";

import React from "react";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { m } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface AuthLayoutProps {
    children: React.ReactNode;
    // Mobile top content
    mobileTitle: string;
    mobileSubtitle?: string;
    // Desktop sidebar
    desktopTitle: string;
    desktopSubtitle?: string;
    // Navigation
    onBackToHome?: () => void;
    // Background variant
    backgroundVariant?: "gradient" | "light" | "dark" | "transparent";
}

export function AuthLayout({ 
    children,
    mobileTitle,
    mobileSubtitle,
    desktopTitle,
    desktopSubtitle,
    onBackToHome,
    backgroundVariant = "gradient",
}: AuthLayoutProps) {
    const router = useRouter();
    
    const handleBackToHome = () => {
        if (onBackToHome) {
            onBackToHome();
        } else {
            router.push('/');
        }
    };

    const getBackgroundClasses = () => {
        switch (backgroundVariant) {
            case "gradient":
                return "bg-gradient-to-br from-[#e8e4ff] via-white to-[#f8a5b2]";
            case "dark":
                return "bg-[#2a2727]";
            case "light":
                return "bg-white";
            case "transparent":
            default:
                return "bg-transparent";
        }
    };

    return (
        <div className={`min-h-screen ${getBackgroundClasses()}`}>
            {/* Mobile Layout - Misma jerarquía que desktop */}
            <div className="lg:hidden w-full min-h-screen flex flex-col items-center justify-center p-6">
                <div className="w-full max-w-md flex flex-col items-center justify-center">
                    {/* Logo */}
                    <div className="flex items-center justify-center mb-6">
                        <Image
                            src="/logos/logo.svg"
                            alt="Logo Loopin"
                            className="h-8 w-auto"
                            width={120}
                            height={40}
                            sizes={IMAGE_SIZES.logo}
                            priority
                        />
                    </div>

                    {/* Título */}
                    <h1 className="text-2xl font-semibold text-[var(--violet)] mb-2 text-center">
                        {mobileTitle}
                    </h1>

                    {/* Subtítulo */}
                    {mobileSubtitle && (
                        <p className="text-sm text-gray-600 mb-8 text-center">
                            {mobileSubtitle}
                        </p>
                    )}

                    {/* Body con inputs */}
                    <div className="w-full">
                        {children}
                    </div>

                    {/* Footer con botón de volver */}
                    <div className="w-full flex justify-center mt-6">
                        <button type="button"
                            onClick={handleBackToHome}
                            className="inline-flex items-center text-gray-500 hover:text-[var(--violet)] transition-colors text-xs gap-1"
                        >
                            <ArrowLeft size={14} />
                            Volver al inicio
                        </button>
                    </div>
                </div>
            </div>

            {/* Desktop Layout */}
            <div className="hidden lg:flex lg:items-center lg:justify-center lg:w-full lg:h-screen lg:p-8">
                <m.div 
                    className="w-full max-w-lg flex flex-col items-center justify-center"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    {/* Logo */}
                    <m.div 
                        className="flex items-center justify-center mb-6"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                    >
                        <Image
                            src="/logos/logo.svg"
                            alt="Logo Loopin"
                            className="h-8 w-auto"
                            width={120}
                            height={40}
                            sizes={IMAGE_SIZES.logo}
                            priority
                        />
                    </m.div>

                    {/* Título */}
                    <m.h1 
                        className="text-2xl font-semibold text-[var(--violet)] mb-2 text-center"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.2 }}
                    >
                        {desktopTitle}
                    </m.h1>

                    {/* Subtítulo */}
                    {desktopSubtitle && (
                        <m.p 
                            className="text-sm text-gray-600 mb-8 text-center"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.3 }}
                        >
                            {desktopSubtitle}
                        </m.p>
                    )}

                    {/* Body con inputs */}
                    <m.div 
                        className="w-full"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.4 }}
                    >
                        {children}
                    </m.div>

                    {/* Footer con botón de volver */}
                    <m.div 
                        className="w-full flex justify-center mt-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4, delay: 0.5 }}
                    >
                        <button type="button"
                            onClick={handleBackToHome}
                            className="inline-flex items-center text-gray-500 hover:text-[var(--violet)] transition-colors text-xs gap-1"
                        >
                            <ArrowLeft size={14} />
                            Volver al inicio
                        </button>
                    </m.div>
                </m.div>
            </div>
        </div>
    );
}
