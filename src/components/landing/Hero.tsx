"use client";

import Section from "./Section";
import { useHeroAnimations } from "./hooks/useHeroAnimations";
import HeroBackground from "./HeroBackground";
import HeroContent from "./HeroContent";
import PhoneMockup from "./PhoneMockup";
import { useEncargadoRegisterNavigation } from "@/hooks/register/encargado/useEncargadoRegisterNavigation";

const Hero = () => {
  const { goToStep1 } = useEncargadoRegisterNavigation();

  const { shouldAnimate, containerVariants, h1Variants, paragraphVariants, buttonVariants, listVariants } = useHeroAnimations({
    animationDelay: 0,
  });

  return (
    // Hero.tsx
    <Section
      id="inicio"
      variant="transparent"
      className="pt-20 sm:pt-25 pb-0 sm:pb-0 min-h-screen sm:max-h-none relative overflow-hidden"
      padding="none"
    >
      <HeroBackground />

      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 md:px-8 lg:px-12 xl:px-16 h-full flex flex-col justify-start sm:justify-start relative pb-0 sm:pb-0 min-h-[calc(100dvh-5rem)] sm:min-h-0">
        <div className="flex-1 min-h-0 sm:hidden" aria-hidden />
        <div className="sm:contents">
          <HeroContent
            containerVariants={containerVariants}
            h1Variants={h1Variants}
            paragraphVariants={paragraphVariants}
            buttonVariants={buttonVariants}
            shouldAnimate={shouldAnimate}
            onCtaClick={goToStep1}
          />
        </div>
        <div className="flex-1 min-h-0 sm:hidden" aria-hidden />

        <div className="relative sm:relative sm:mt-4">
          <PhoneMockup shouldAnimate={shouldAnimate} listVariants={listVariants} />
        </div>
      </div>
    </Section>
  );
};

export default Hero;
