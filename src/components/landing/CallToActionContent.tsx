"use client";

import type { Ref } from "react";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import Button from "@/components/ui/buttons/Button";
import { ChevronDown, Mail } from "lucide-react";

interface CallToActionContentProps {
    sectionRef: Ref<HTMLDivElement>;
    titleRef: Ref<HTMLHeadingElement>;
    textRef: Ref<HTMLParagraphElement>;
    buttonsRef: Ref<HTMLDivElement>;
    imageDesktopRef: Ref<HTMLDivElement>;
    imageMobileRef: Ref<HTMLDivElement>;
    onEmpezarAhora: () => void;
    onAgendarDemo: () => void;
}

export default function CallToActionContent({
    sectionRef,
    titleRef,
    textRef,
    buttonsRef,
    imageDesktopRef,
    imageMobileRef,
    onEmpezarAhora,
    onAgendarDemo,
}: CallToActionContentProps) {
    return (
        <div ref={sectionRef} className="relative z-10 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-center">
                <div className="order-1 lg:order-1 hidden lg:flex items-center justify-center h-full min-h-[500px] lg:min-h-[600px] xl:min-h-[700px] overflow-visible">
                    <div
                        ref={imageDesktopRef}
                        className="flex items-center justify-center w-full h-full"
                    >
                        <Image
                            src="/imgs/mockup-cta.png"
                            alt="Loopin Dashboard"
                            width={1200}
                            height={800}
                            sizes={IMAGE_SIZES.ctaDesktop}
                            className="w-full h-auto max-h-[90vh] object-contain"
                            priority
                            style={{
                                maxHeight: "90vh",
                                height: "auto",
                            }}
                        />
                    </div>
                </div>

                <div className="relative z-20 flex flex-col justify-center text-left order-1 lg:order-2 overflow-hidden">
                    <h2
                        ref={titleRef}
                        className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 md:mb-8 leading-tight"
                    >
                        Sumate a la nueva forma
                        <br />
                        de <span className="text-[var(--rose-100)]">fidelizar clientes</span>
                    </h2>

                    <p
                        ref={textRef}
                        className="text-lg md:text-xl text-white/90 mb-8 md:mb-10 leading-relaxed"
                    >
                        Convertí cada compra en un motivo para volver. Clientes más felices, más crecimiento para tu comercio<br />
                        <strong>más crecimiento para tu comercio</strong>
                    </p>

                    <div
                        ref={buttonsRef}
                        className="flex flex-col sm:flex-row gap-3 sm:gap-4"
                    >
                        <Button
                            variant="cta"
                            rounded="full"
                            size="md"
                            icon={ChevronDown}
                            iconPosition="right"
                            className="w-full sm:w-auto px-8 py-3 !bg-white !from-white !to-white !text-[var(--violet)] hover:!bg-gray-100 shadow-xl hover:!scale-105 border-transparent"
                            onClick={onEmpezarAhora}
                        >
                            Empezar ahora
                        </Button>
                        <Button
                            variant="secondary"
                            rounded="full"
                            size="md"
                            icon={Mail}
                            iconPosition="left"
                            className="w-full sm:w-auto px-8 py-3 font-semibold duration-300 transform border-2 border-white text-white bg-transparent hover:!bg-white hover:!text-[var(--violet)] hover:!border-white"
                            onClick={onAgendarDemo}
                        >
                            Agendar demo
                        </Button>
                    </div>
                </div>

                <div className="relative order-2 lg:hidden flex items-center justify-center w-full py-8">
                    <div
                        ref={imageMobileRef}
                        className="relative w-full max-w-md mx-auto"
                    >
                        <Image
                            src="/imgs/mockup-cta-mobile.png"
                            alt="Loopin Dashboard Mobile"
                            width={600}
                            height={800}
                            sizes={IMAGE_SIZES.ctaMobile}
                            className="relative w-full h-auto object-contain"
                            priority
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
