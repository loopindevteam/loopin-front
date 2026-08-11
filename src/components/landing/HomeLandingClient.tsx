"use client";

import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import QueEsLoopin from "@/components/landing/QueEsLoopin";
import LoyaltySection from "@/components/landing/LoyaltySection";
import VisualComparisonSection from "@/components/landing/VisualComparisonSection";
import About from "@/components/landing/About";
import Beneficios from "@/components/landing/Beneficios";
import CtaSumarComercio from "@/components/landing/CtaSumarComercio";
import AboutUs from "@/components/landing/AboutUs";
import CallToAction from "@/components/landing/CallToAction";
import Footer from "@/components/landing/Footer";
import Animated from "@/components/landing/Animated";
import MainLayout from "@/components/landing/MainLayout";
import Modal from "@/components/landing/Modal";
import { useModal } from "@/components/landing/hooks/useModal";
import WhatsAppFloat from "@/components/landing/ButtonWhp";
import SmoothScrollProvider from "@/components/landing/SmootScrollProvider";
import CustomCursor from "@/components/landing/CustomCursor";
import { useEffect } from "react";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import type { BillingPlan } from "@/types/domain/billing";

/**
 * Capa interactiva de la landing (GSAP + Lenis + ScrollTrigger).
 * Se monta sobre el shell RSC y lo oculta al hidratar.
 */
export default function HomeLandingClient({
    plans,
}: {
    plans: BillingPlan[];
}) {
    const { isOpen, closeModal } = useModal();
    const isHydrated = useIsHydrated();

    useEffect(() => {
        if (!isHydrated) return;
        document.documentElement.classList.add("landing-client-active");
        return () => {
            document.documentElement.classList.remove("landing-client-active");
        };
    }, [isHydrated]);

    if (!isHydrated) return null;

    return (
        <SmoothScrollProvider>
            <MainLayout>
                <Animated />
                <Navbar />
                <Hero />
                <QueEsLoopin />
                <LoyaltySection />
                <VisualComparisonSection />
                <About />
                <Beneficios />
                <CtaSumarComercio plans={plans} />
                <AboutUs />
                <CallToAction />
                <Footer />

                <Modal isOpen={isOpen} closeModal={closeModal} />
                <WhatsAppFloat />
                <CustomCursor />
            </MainLayout>
        </SmoothScrollProvider>
    );
}
