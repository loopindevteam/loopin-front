"use client";

import AnimatedCounter from "./AnimatedCounter";

const PointsCard = () => {
  return (
    <div className="w-full bg-gradient-to-br from-[var(--violet)] to-[var(--violet-200)] h-36 rounded-[var(--lp-radius-lg)] p-6 mb-8 text-white shadow-lg relative overflow-hidden flex flex-col justify-between shrink-0 z-10">
      <div>
        <span className="text-xs opacity-90 uppercase tracking-widest font-semibold">Tus puntos</span>
        <div className="flex items-baseline gap-1 mt-1">
          <AnimatedCounter />
          <span className="text-sm opacity-90 font-medium">pts</span>
        </div>
      </div>
      <div className="text-[10px] opacity-70">Chef Resto</div>

      {/* Decor shapes */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white/10 rounded-full blur-xl" />
      <div className="absolute right-8 -top-8 w-20 h-20 bg-white/10 rounded-full blur-lg" />
    </div>
  );
};

export default PointsCard;

