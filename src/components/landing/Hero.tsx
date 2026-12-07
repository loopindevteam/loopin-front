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
    <Section
      id="inicio"
      variant="transparent"
      className="!px-0 pt-[calc(5rem+env(safe-area-inset-top,0px))] sm:pt-25 pb-0 min-h-0 sm:min-h-screen relative overflow-x-hidden"
      padding="none"
    >
      <HeroBackground />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 flex flex-col relative min-h-0">
        <div className="shrink-0 sm:contents">
          <HeroContent
            containerVariants={containerVariants}
            h1Variants={h1Variants}
            paragraphVariants={paragraphVariants}
            buttonVariants={buttonVariants}
            shouldAnimate={shouldAnimate}
            onCtaClick={goToStep1}
          />
        </div>

        {/* Empuja el phone al piso del hero; min-h evita colisión con el CTA */}
        <div className="h-6 sm:flex-1 sm:min-h-12" aria-hidden />

        <div className="relative shrink-0">
          <PhoneMockup shouldAnimate={shouldAnimate} listVariants={listVariants} />
        </div>
      </div>
    </Section>
  );
};

export default Hero;
