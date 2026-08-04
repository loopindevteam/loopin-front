"use client";

import { m, Variants } from "framer-motion";
import Button from "@/components/ui/buttons/Button";

interface HeroContentProps {
  containerVariants: Variants;
  badgeVariants: Variants;
  h1Variants: Variants;
  paragraphVariants: Variants;
  buttonVariants: Variants;
  shouldAnimate: boolean;
  onContactClick: () => void;
}

const HeroContent = ({
  containerVariants,
  h1Variants,
  paragraphVariants,
  buttonVariants,
  shouldAnimate,
  onContactClick,
}: HeroContentProps) => {
  return (
    <m.div
      className="container mx-auto z-10 flex flex-col items-center text-center max-w-6xl relative pt-4 sm:pt-0 mb-4 sm:mb-12 gap-4 sm:gap-0"
      variants={containerVariants}
      initial="hidden"
      animate={shouldAnimate ? "visible" : "hidden"}
    >
      {/* 1. Badge - Primero en aparecer */}
      {/* <m.div
        variants={badgeVariants}
        initial="hidden"
        animate={shouldAnimate ? "visible" : "hidden"}
        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--violet-0)] border border-[var(--violet-100)] my-4 sm:my-5"
      >
        <TrendingUp size={14} className="text-[var(--violet)]" />
        <span className="text-xs sm:text-sm font-semibold text-[var(--violet)] tracking-wide">
          +30% en consumo de clientes leales
        </span>
      </m.div> */}

      {/* 2. H1 - Segundo, más destacado */}
      <m.h1
        variants={h1Variants}
        initial="hidden"
        animate={shouldAnimate ? "visible" : "hidden"}
        className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-bold leading-[1.1] mb-0 sm:mb-6 text-[var(--black)] tracking-tight"
      >
        Activá el poder de la
        <span className="block text-[var(--violet)]">
          fidelización inteligente
        </span>
        y hacé que tus clientes
        <br className="hidden md:block" /> vuelvan solos
      </m.h1>

      {/* 3. Párrafo - Tercero */}
      <m.p
        variants={paragraphVariants}
        initial="hidden"
        animate={shouldAnimate ? "visible" : "hidden"}
        className="text-lg text-[var(--gray-600)] mb-0 sm:mb-8 leading-relaxed mx-auto max-w-2xl"
      >
        Convierte cada compra en una próxima visita.
        <br className="hidden sm:block" />
        Más clientes fieles, más ventas para tu negocio.
      </m.p>

      {/* 4. Botón - Último */}
      <m.div
        variants={buttonVariants}
        initial="hidden"
        animate={shouldAnimate ? "visible" : "hidden"}
        className="flex flex-col items-center gap-3 w-full mb-0 sm:mb-4"
      >
        <Button
          variant="secondary"
          rounded="full"
          size="sm"
          onClick={onContactClick}
          className="w-auto text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-2.5 border-2 hover:!bg-[var(--violet-50)] hover:!text-[var(--violet)] hover:!border-[var(--violet)]"
        >
          ¡EMPEZAR AHORA!
        </Button>
      </m.div>
    </m.div>
  );
};

export default HeroContent;