"use client";

import { motion } from "framer-motion";
import { ShoppingBag, Gift } from "lucide-react";

interface FeedItemProps {
  type: "purchase" | "reward" | "filler";
  name: string;
  price: string;
  points?: string;
  icon?: string;
  color?: string;
  shouldAnimate?: boolean;
}

const FeedItem = ({
  type,
  name,
  price,
  points,
  icon,
  color,
  shouldAnimate = false,
}: FeedItemProps) => {
  if (type === "purchase") {
    return (
      <div className="w-full p-3 bg-white rounded-2xl shadow-sm border border-[var(--gray-100)] flex items-center gap-3 overflow-hidden">
        <div className="w-10 h-10 bg-gradient-to-br from-orange-200 to-orange-300 rounded-xl shrink-0 flex items-center justify-center">
          <ShoppingBag size={18} className="text-orange-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-[var(--black)] mb-0.5 truncate">{name}</div>
          <div className="text-[10px] text-[var(--gray-400)]">{price}</div>
        </div>
        <div className="text-[10px] font-bold text-[var(--violet)] shrink-0">{points}</div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          animate={shouldAnimate ? {
            backgroundColor: ["#f4f4f4", "#7b61ff", "#7b61ff", "#f4f4f4"],
            color: ["#9f9f9f", "#ffffff", "#ffffff", "#9f9f9f"],
            opacity: [1, 0.7, 0.7, 1]
          } : {
            backgroundColor: "#f4f4f4",
            color: "#9f9f9f",
            opacity: 1
          }}
          transition={{
            duration: 0.5,
            delay: 2.5,
            repeat: Infinity,
            repeatDelay: 10.5,
            times: [0, 0.1, 0.3, 0.4]
          }}
          className="px-3 py-1 rounded-full text-[10px] font-bold transition-all shrink-0 whitespace-nowrap"
        >
          Comprar
        </motion.button>
      </div>
    );
  }

  if (type === "reward") {
    return (
      <div className="w-full p-3 bg-white rounded-2xl shadow-sm border border-[var(--gray-100)] flex items-center gap-3 relative overflow-hidden">
        <div className="absolute left-0 top-0 w-1 h-full bg-[var(--rose)]" />
        <div className="w-10 h-10 bg-gradient-to-br from-[var(--rose-50)] to-[var(--rose)] rounded-xl shrink-0 flex items-center justify-center">
          <Gift size={18} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-[var(--black)] mb-0.5 truncate">{name}</div>
          <div className="text-[10px] text-[var(--gray-400)]">{price}</div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          animate={{
            opacity: [1, 0.6, 0.6, 1],
            scale: [1, 0.95, 0.95, 1]
          }}
          transition={{
            duration: 0.4,
            delay: 6.7,
            repeat: Infinity,
            repeatDelay: 11.6,
            times: [0, 0.2, 0.5, 0.7]
          }}
          className="px-3 py-1 bg-[var(--rose)] text-white text-[10px] font-bold rounded-full transition-all shrink-0 whitespace-nowrap"
        >
          Canjear
        </motion.button>
      </div>
    );
  }

  // Filler item
  return (
    <div className="w-full p-3 bg-white rounded-2xl shadow-sm border border-[var(--gray-100)] opacity-60 flex items-center gap-3 overflow-hidden">
      <div className={`w-10 h-10 bg-gradient-to-br ${color} rounded-xl shrink-0 flex items-center justify-center text-xl`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold text-[var(--black)] mb-0.5 truncate">{name}</div>
        <div className="text-[10px] text-[var(--gray-400)]">{price}</div>
      </div>
      <div className="text-[10px] font-bold text-[var(--violet)] shrink-0">{points}</div>
    </div>
  );
};

export default FeedItem;

