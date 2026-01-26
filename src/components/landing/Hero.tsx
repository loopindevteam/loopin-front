"use client";

import Section from "./Section";
import useWhp from "./hooks/useWhp";
import { useHeroAnimations } from "./hooks/useHeroAnimations";
import HeroBackground from "./HeroBackground";
import HeroContent from "./HeroContent";
import PhoneMockup from "./PhoneMockup";

const Hero = () => {
  const { sendMessage } = useWhp({
    message: "Hola, me gustaría empezar a fidelizar mis clientes con Loopin!",
  });

  const { shouldAnimate, containerVariants, badgeVariants, h1Variants, paragraphVariants, buttonVariants, listVariants } = useHeroAnimations({
    animationDelay: 3200, // Empieza después del Navbar (2.4s + 0.6s duración = 3.0s) + 0.2s de margen
  });

  const sendWhatsappMessage = () => {
    sendMessage();
  };

  return (
    <Section
      id="inicio"
      variant="transparent"
      className="pt-20 sm:pt-32 pb-0 overflow-hidden min-h-screen snap-start flex flex-col justify-start relative"
      padding="none"
    >
      <HeroBackground />

      <HeroContent
        containerVariants={containerVariants}
        badgeVariants={badgeVariants}
        h1Variants={h1Variants}
        paragraphVariants={paragraphVariants}
        buttonVariants={buttonVariants}
        shouldAnimate={shouldAnimate}
        onContactClick={sendWhatsappMessage}
      />

      <PhoneMockup shouldAnimate={shouldAnimate} listVariants={listVariants} />
    </Section>
  );
};

export default Hero;
