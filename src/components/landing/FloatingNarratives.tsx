"use client";

import { ShoppingBag, Coins, Gift, Repeat } from "lucide-react";
import FloatingNarrative from "./FloatingNarrative";

const FloatingNarratives = () => {
  return (
    <>
      {/* Mobile Version - Contained within phone bounds */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[260px] sm:hidden h-[350px] z-30 pointer-events-none overflow-visible" style={{ maxWidth: 'calc(100vw - 2rem)' }}>
        {/* 1. "Compra" - Bottom Right Edge - Adjusted to stay within bounds */}
        <FloatingNarrative
          delay={2}
          start={{ right: "4px", top: 220, x: "0%", scale: 0.75, opacity: 0 }}
          animate={{
            x: ["0%", "8%", "8%", "0%"],
            y: [0, -15, -15, 0],
            scale: [0.75, 0.9, 0.9, 0.75],
            opacity: [0, 1, 1, 0]
          }}
          icon={<ShoppingBag size={16} />}
          label="Compra"
          color="var(--black)"
          bg="var(--white)"
          border="var(--gray-200)"
        />

        {/* 2. "+ Points" - Right Edge, Middle - Adjusted */}
        <FloatingNarrative
          delay={4}
          start={{ right: "4px", top: 150, x: "0%", scale: 0.75, opacity: 0 }}
          animate={{
            x: ["0%", "8%", "8%", "0%"],
            y: [0, -15, -15, 0],
            scale: [0.75, 0.9, 0.9, 0.75],
            opacity: [0, 1, 1, 0]
          }}
          icon={<Coins size={16} />}
          label="+120 pts"
          color="var(--violet)"
          bg="var(--white)"
          border="var(--violet-100)"
        />

        {/* 3. "Canje" - Left Edge, Middle - Adjusted */}
        <FloatingNarrative
          delay={7}
          start={{ left: "4px", top: 200, x: "0%", scale: 0.75, opacity: 0 }}
          animate={{
            x: ["0%", "-8%", "-8%", "0%"],
            y: [0, -15, -15, 0],
            scale: [0.75, 0.9, 0.9, 0.75],
            opacity: [0, 1, 1, 0]
          }}
          icon={<Gift size={16} />}
          label="Canje!"
          color="var(--rose)"
          bg="var(--white)"
          border="var(--rose-100)"
        />

        {/* 4. Loop "Cliente regresa" - Left Edge, Top - Adjusted */}
        <FloatingNarrative
          delay={10}
          start={{ left: "4px", top: 80, x: "0%", scale: 0.75, opacity: 0 }}
          animate={{
            x: ["0%", "-8%", "-8%", "0%"],
            y: [0, -15, -15, 0],
            scale: [0.75, 0.9, 0.9, 0.75],
            opacity: [0, 1, 1, 0]
          }}
          icon={<Repeat size={16} />}
          label="Cliente Regresa"
          color="var(--violet-200)"
          bg="var(--white)"
          border="var(--violet-100)"
        />
      </div>

      {/* Desktop Version - Overflowing for depth */}
      <div className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-[380px] md:w-[420px] h-[400px] z-30 pointer-events-none overflow-visible">
        {/* 1. "Compra" - Bottom Right Edge */}
        <FloatingNarrative
          delay={2}
          start={{ right: 0, top: 300, x: "45%", scale: 0.8, opacity: 0 }}
          animate={{
            x: ["45%", "55%", "55%", "45%"],
            y: [0, -20, -20, 0],
            scale: [0.8, 1, 1, 0.8],
            opacity: [0, 1, 1, 0]
          }}
          icon={<ShoppingBag size={18} />}
          label="Compra"
          color="var(--black)"
          bg="var(--white)"
          border="var(--gray-200)"
        />

        {/* 2. "+ Points" - Right Edge, Middle */}
        <FloatingNarrative
          delay={4}
          start={{ right: 0, top: 180, x: "45%", scale: 0.8, opacity: 0 }}
          animate={{
            x: ["45%", "55%", "55%", "45%"],
            y: [0, -20, -20, 0],
            scale: [0.8, 1, 1, 0.8],
            opacity: [0, 1, 1, 0]
          }}
          icon={<Coins size={18} />}
          label="+120 pts"
          color="var(--violet)"
          bg="var(--white)"
          border="var(--violet-100)"
        />

        {/* 3. "Canje" - Left Edge, Middle */}
        <FloatingNarrative
          delay={7}
          start={{ left: 0, top: 250, x: "-45%", scale: 0.8, opacity: 0 }}
          animate={{
            x: ["-45%", "-55%", "-55%", "-45%"],
            y: [0, -20, -20, 0],
            scale: [0.8, 1, 1, 0.8],
            opacity: [0, 1, 1, 0]
          }}
          icon={<Gift size={18} />}
          label="Canje!"
          color="var(--rose)"
          bg="var(--white)"
          border="var(--rose-100)"
        />

        {/* 4. Loop "Cliente regresa" - Left Edge, Top */}
        <FloatingNarrative
          delay={10}
          start={{ left: 0, top: 100, x: "-45%", scale: 0.8, opacity: 0 }}
          animate={{
            x: ["-45%", "-55%", "-55%", "-45%"],
            y: [0, -20, -20, 0],
            scale: [0.8, 1, 1, 0.8],
            opacity: [0, 1, 1, 0]
          }}
          icon={<Repeat size={18} />}
          label="Cliente Regresa"
          color="var(--violet-200)"
          bg="var(--white)"
          border="var(--violet-100)"
        />
      </div>
    </>
  );
};

export default FloatingNarratives;

