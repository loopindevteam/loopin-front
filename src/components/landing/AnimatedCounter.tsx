"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

const AnimatedCounter = () => {
  const count = useMotionValue(1000);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    // Current visual flow: 1000 -> 1120 (Purchase) -> 620 (Redeem) -> 1000 (Loop)
    // Timings matched to listVariants duration (12s loop)
    const controls = animate(count, [1000, 1000, 1120, 1120, 620, 620, 1000], {
      times: [0, 0.2, 0.3, 0.6, 0.7, 0.9, 1], // Wait, then Add, Wait, then Drop, Wait, Reset
      duration: 12,
      ease: "easeInOut",
      repeat: Infinity,
    });
    return controls.stop;
  }, [count]);

  return <motion.span className="text-5xl font-bold tracking-tight">{rounded}</motion.span>;
};

export default AnimatedCounter;

