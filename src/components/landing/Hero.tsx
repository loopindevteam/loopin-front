"use client";

import Section from "./Section";
import useWhp from "./hooks/useWhp";
import { useHeroAnimations } from "./hooks/useHeroAnimations";
import HeroBackground from "./HeroBackground";
import HeroContent from "./HeroContent";
import PhoneMockup from "./PhoneMockup";

const Hero = () => {
  const { sendMessage } = useWhp();

  const { shouldAnimate, containerVariants, badgeVariants, h1Variants, paragraphVariants, buttonVariants, listVariants } = useHeroAnimations({
    animationDelay: 3200, // Empieza después del Navbar (2.4s + 0.6s duración = 3.0s) + 0.2s de margen
  });

  const sendWhatsappMessage = () => {
    sendMessage();
  };

  return (
    // Hero.tsx
    <Section
      id="inicio"
      variant="transparent"
      className="pt-20 sm:pt-25 pb-0 sm:pb-0 min-h-screen sm:max-h-none relative overflow-hidden"
      padding="none"
    >
      <HeroBackground />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 h-full flex flex-col justify-start sm:justify-start relative pb-0 sm:pb-0 min-h-[calc(100dvh-5rem)] sm:min-h-0">
        <div className="flex-1 flex flex-col justify-center sm:contents">
          <HeroContent
            containerVariants={containerVariants}
            badgeVariants={badgeVariants}
            h1Variants={h1Variants}
            paragraphVariants={paragraphVariants}
            buttonVariants={buttonVariants}
            shouldAnimate={shouldAnimate}
            onContactClick={sendWhatsappMessage}
          />
        </div>

        <div className="relative sm:relative sm:mt-4">
          <PhoneMockup shouldAnimate={shouldAnimate} listVariants={listVariants} />
        </div>
      </div>
    </Section>
  );
};

export default Hero;