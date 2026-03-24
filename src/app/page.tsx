"use client";
import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import LoyaltySection from "../components/landing/LoyaltySection";
import VisualComparisonSection from "../components/landing/VisualComparisonSection";
import About from "../components/landing/About";
import Beneficios from "@/components/landing/Beneficios";
import CtaSumarComercio from "@/components/landing/CtaSumarComercio";
import AboutUs from "@/components/landing/AboutUs";
import CallToAction from "../components/landing/CallToAction";
import Footer from "../components/landing/Footer";
import Animated from "../components/landing/Animated";
import MainLayout from "../components/landing/MainLayout";
import Modal from "../components/landing/Modal";
import { useModal } from "../components/landing/hooks/useModal";
import WhatsAppFloat from "@/components/landing/ButtonWhp";
import SmoothScrollProvider from "@/components/landing/SmootScrollProvider";
// import VideoSection from "@/components/landing/VideoSection";

export default function Home() {

  const { isOpen, closeModal } = useModal();

  return (
    <SmoothScrollProvider>
      <MainLayout>
        <Animated />
        <Navbar />
        <Hero />
        <LoyaltySection />
        <VisualComparisonSection />
        <About />
        {/* <VideoSection/> */}
        <Beneficios />
        <CtaSumarComercio />
        <AboutUs />
        <CallToAction/>
        <Footer />

        {/* Modales */}
        <Modal isOpen={isOpen} closeModal={closeModal} />
        <WhatsAppFloat />
      </MainLayout>
    </SmoothScrollProvider>
  );
}