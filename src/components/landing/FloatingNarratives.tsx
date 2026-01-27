"use client";

import { ShoppingBag, Coins, Gift, Repeat } from "lucide-react";
import FloatingNarrative from "./FloatingNarrative";

const FloatingNarratives = () => {
  return (
    <>
      {/* Mobile Version - Sobre el phone */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] sm:hidden h-full z-30 pointer-events-none" style={{ maxWidth: 'calc(100vw - 2rem)' }}>
        {/* 1. "Compra" - Bottom Right Edge */}
        <FloatingNarrative
          delay={2}
          start={{ right: "8px", top: 300, x: "0%", scale: 0.8, opacity: 0 }}
          animate={{
            x: ["0%", "10%", "10%", "0%"],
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
          start={{ right: "8px", top: 180, x: "0%", scale: 0.8, opacity: 0 }}
          animate={{
            x: ["0%", "10%", "10%", "0%"],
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
          start={{ left: "8px", top: 250, x: "0%", scale: 0.8, opacity: 0 }}
          animate={{
            x: ["0%", "-10%", "-10%", "0%"],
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
          start={{ left: "8px", top: 100, x: "0%", scale: 0.8, opacity: 0 }}
          animate={{
            x: ["0%", "-10%", "-10%", "0%"],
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

      {/* Desktop Version - Overflowing for depth */}
      <div className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-[380px] md:w-[420px] h-full z-30 pointer-events-none">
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

