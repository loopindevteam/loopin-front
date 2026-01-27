"use client";

import { motion, Variants } from "framer-motion";
import PointsCard from "./PointsCard";
import ProductFeed from "./ProductFeed";
import FloatingNarratives from "./FloatingNarratives";

interface PhoneMockupProps {
  shouldAnimate: boolean;
  listVariants: Variants;
}

const PhoneMockup = ({ shouldAnimate, listVariants }: PhoneMockupProps) => {
  return (
<div className="w-full flex justify-center z-20 sm:-mt-8 h-[320px] sm:h-[400px]">
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={shouldAnimate ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: false, margin: "-100px" }}
        transition={{ duration: 0.8, ease: "easeOut", delay: 0.5 }}
        className="relative w-full h-full flex justify-center max-w-full"
      >
        {/* Phone Body - Larger, Black Frame, Cinematic Crop */}
        <div className="relative w-[300px] sm:w-[380px] md:w-[420px] h-[800px] bg-[var(--white)] border-[12px] sm:border-[14px] border-[var(--black)] rounded-[3rem] sm:rounded-[3.5rem] shadow-2xl overflow-hidden z-20" style={{ clipPath: 'inset(0 0 50% 0)' }}>
          {/* Notch - Black */}
          <div className="absolute top-0 left-0 w-full h-8 bg-[var(--black)]/20 z-30 flex justify-center items-end rounded-b-[2rem]">
            <div className="w-28 h-5 bg-zinc-800 rounded-full mb-2" />
          </div>

          {/* Screen Content */}
          <div className="w-full h-full bg-[#FAFAFA] pt-14 px-6 flex flex-col relative">
            <PointsCard />
            <ProductFeed listVariants={listVariants} shouldAnimate={shouldAnimate} />
          </div>
        </div>

        {/* Floating Narratives - Sobre el phone */}
        <FloatingNarratives />
      </motion.div>
    </div>
  );
};

export default PhoneMockup;