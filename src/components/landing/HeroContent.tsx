"use client";

import { m, Variants } from "framer-motion";
import Button from "@/components/ui/buttons/Button";

interface HeroContentProps {
    containerVariants: Variants;
    h1Variants: Variants;
    paragraphVariants: Variants;
    buttonVariants: Variants;
    shouldAnimate: boolean;
    onCtaClick: () => void;
}

const HeroContent = ({
    containerVariants,
    h1Variants,
    paragraphVariants,
    buttonVariants,
    shouldAnimate,
    onCtaClick,
}: HeroContentProps) => {
    return (
        <m.div
            className="container mx-auto z-10 flex flex-col items-center text-center max-w-6xl relative pt-0 sm:pt-0 mb-0 sm:mb-12 gap-4 sm:gap-0"
            variants={containerVariants}
            initial="hidden"
            animate={shouldAnimate ? "visible" : "hidden"}
        >
            <m.h1
                variants={h1Variants}
                className="text-[2.35rem] sm:text-4xl md:text-6xl lg:text-8xl font-bold leading-[1.1] mb-0 sm:mb-6 text-[var(--black)] tracking-tight text-pretty"
            >
                Activá el poder de{" "}
                <span className="whitespace-nowrap">
                    la <span className="text-[var(--violet)]">fidelización</span>
                </span>{" "}
                <span className="text-[var(--violet)]">inteligente</span> y hacé
                que tus clientes
                <br className="hidden md:block" /> vuelvan solos
            </m.h1>

            <m.p
                variants={paragraphVariants}
                className="text-xl text-[var(--gray-600)] mb-0 sm:mb-8 leading-relaxed mx-auto max-w-2xl"
            >
                Convierte cada compra en una próxima visita.{" "}
                <br className="hidden sm:block" />
                Más clientes fieles, más ventas para tu negocio.
            </m.p>

            <m.div
                variants={buttonVariants}
                className="flex flex-col items-center gap-3 w-full mb-0 sm:mb-4"
            >
                <Button
                    variant="cta"
                    rounded="full"
                    size="sm"
                    onClick={onCtaClick}
                    className="w-auto text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-2.5 shadow-lg shadow-[var(--violet)]/20"
                >
                    ¡EMPEZAR AHORA!
                </Button>
            </m.div>
        </m.div>
    );
};

export default HeroContent;
