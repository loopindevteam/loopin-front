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
    <div className="w-full flex justify-center z-20 sm:-mt-8 h-[280px] sm:h-[400px] overflow-hidden">
      <motion.div
        initial={{ y: "100%", opacity: 0, scale: 0.9 }}
        animate={shouldAnimate ? { y: 0, opacity: 1, scale: 1 } : { y: "100%", opacity: 0, scale: 0.9 }}
        whileInView={{ y: 0, opacity: 1, scale: 1 }}
        viewport={{ once: false, margin: "-50px" }}
        transition={{ 
          duration: 1, 
          ease: [0.16, 1, 0.3, 1],
          delay: shouldAnimate ? 0.5 : 0
        }}
        className="relative w-full h-full flex justify-center max-w-full overflow-visible"
      >
        {/* Phone Body - Smaller on mobile, Larger on desktop */}
        <motion.div 
          className="relative w-[260px] sm:w-[380px] md:w-[420px] h-[700px] sm:h-[800px] bg-[var(--white)] border-[10px] sm:border-[14px] border-[var(--black)] rounded-[2.5rem] sm:rounded-[3.5rem] shadow-2xl overflow-hidden z-20" 
          style={{ clipPath: 'inset(0 0 50% 0)' }}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={shouldAnimate ? { scale: 1, opacity: 1 } : { scale: 0.95, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: false, margin: "-50px" }}
          transition={{ 
            duration: 0.8, 
            ease: [0.16, 1, 0.3, 1],
            delay: shouldAnimate ? 0.7 : 0
          }}
        >
          {/* Notch - Black */}
          <div className="absolute top-0 left-0 w-full h-7 sm:h-8 bg-[var(--black)]/20 z-30 flex justify-center items-end rounded-b-[1.8rem] sm:rounded-b-[2rem]">
            <div className="w-24 sm:w-28 h-4 sm:h-5 bg-zinc-800 rounded-full mb-1.5 sm:mb-2" />
          </div>

          {/* Screen Content */}
          <div className="w-full h-full bg-[#FAFAFA] pt-12 sm:pt-14 px-5 sm:px-6 flex flex-col relative">
            <PointsCard />
            <ProductFeed listVariants={listVariants} shouldAnimate={shouldAnimate} />
          </div>
        </motion.div>

        {/* Floating Narratives - Sobre el phone */}
        <FloatingNarratives />
      </motion.div>
    </div>
  );
};

export default PhoneMockup;