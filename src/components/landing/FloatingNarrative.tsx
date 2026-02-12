"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface FloatingNarrativeProps {
  delay: number;
  start: {
    right?: number | string;
    left?: number | string;
    top: number;
    x: string;
    scale: number;
    opacity: number;
  };
  animate: {
    x: string[];
    y: number[];
    scale: number[];
    opacity: number[];
  };
  icon: React.ReactNode;
  label: string;
  color: string;
  bg?: string;
  border?: string;
}

const FloatingNarrative = ({
  delay,
  start,
  animate,
  icon,
  label,
  color,
  bg = "white",
  border = "gray-100"
}: FloatingNarrativeProps) => {
  // Estado para controlar cuando aparecen los elementos flotantes
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    // Esperar a que el Hero esté visible (3.5s) + delay adicional
    const timer = setTimeout(() => {
      setShouldShow(true);
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  if (!shouldShow) return null;

  return (
    <motion.div
      className="absolute z-40 flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-xl"
      style={{
        color: color,
        backgroundColor: bg,
        border: `1px solid ${border}`,
        ...start // Initial positions applied immediately
      }}
      animate={animate}
      transition={{
        duration: 4, // Shorter lifecycle for each bubble
        times: [0, 0.2, 0.8, 1],
        delay: delay,
        repeat: Infinity,
        repeatDelay: 8, // Wait for next cycle
        ease: "easeInOut"
      }}
    >
      <div className="p-1.5 rounded-full flex items-center justify-center relative">
        <div className="absolute inset-0 rounded-full" style={{ backgroundColor: color, opacity: 0.15 }}></div>
        <div className="relative z-10" style={{ color: color }}>
          {React.cloneElement(icon as React.ReactElement, { size: 16, color: color })}
        </div>
      </div>
      <span className="font-bold text-sm whitespace-nowrap">{label}</span>
    </motion.div>
  );
};

export default FloatingNarrative;

