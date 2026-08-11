"use client";

import { m, Variants } from "framer-motion";
import PointsCard from "./PointsCard";
import ProductFeed from "./ProductFeed";
import FloatingNarratives from "./FloatingNarratives";

interface PhoneMockupProps {
    shouldAnimate: boolean;
    listVariants: Variants;
}

/** Entra después del stagger más lento del copy. */
const PHONE_DELAY = 0.85;

const PhoneMockup = ({ shouldAnimate, listVariants }: PhoneMockupProps) => {
    return (
        <div className="w-full flex justify-center z-20 sm:-mt-8 h-[280px] sm:h-[400px] overflow-hidden">
            <m.div
                initial={{ y: "40%", opacity: 0, scale: 0.94 }}
                animate={
                    shouldAnimate
                        ? { y: 0, opacity: 1, scale: 1 }
                        : { y: "40%", opacity: 0, scale: 0.94 }
                }
                transition={{
                    duration: 0.9,
                    ease: [0.16, 1, 0.3, 1],
                    delay: shouldAnimate ? PHONE_DELAY : 0,
                }}
                className="relative w-full h-full flex justify-center max-w-full overflow-visible"
            >
                <m.div
                    className="relative w-[260px] sm:w-[380px] md:w-[420px] h-[700px] sm:h-[800px] bg-[var(--white)] border-[10px] sm:border-[14px] border-[var(--black)] rounded-[2.5rem] sm:rounded-[3.5rem] shadow-2xl overflow-hidden z-20"
                    style={{ clipPath: "inset(0 0 50% 0)" }}
                    initial={{ scale: 0.96, opacity: 0 }}
                    animate={
                        shouldAnimate
                            ? { scale: 1, opacity: 1 }
                            : { scale: 0.96, opacity: 0 }
                    }
                    transition={{
                        duration: 0.75,
                        ease: [0.16, 1, 0.3, 1],
                        delay: shouldAnimate ? PHONE_DELAY + 0.12 : 0,
                    }}
                >
                    <div className="absolute top-0 left-0 w-full h-7 sm:h-8 bg-[var(--black)]/20 z-30 flex justify-center items-end rounded-b-[1.8rem] sm:rounded-b-[2rem]">
                        <div className="w-24 sm:w-28 h-4 sm:h-5 bg-zinc-800 rounded-full mb-1.5 sm:mb-2" />
                    </div>

                    <div className="w-full h-full bg-[#FAFAFA] pt-12 sm:pt-14 px-5 sm:px-6 flex flex-col relative">
                        <PointsCard />
                        <ProductFeed
                            listVariants={listVariants}
                            shouldAnimate={shouldAnimate}
                        />
                    </div>
                </m.div>

                <FloatingNarratives />
            </m.div>
        </div>
    );
};

export default PhoneMockup;
