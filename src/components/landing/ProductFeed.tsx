"use client";

import { m, Variants } from "framer-motion";
import FeedItem from "./FeedItem";

interface ProductFeedProps {
  listVariants: Variants;
  shouldAnimate: boolean;
}

const FILLER_ITEMS = [
  { name: "Croissant", price: "$1.800", points: "+90", icon: "🥐", color: "from-yellow-200 to-yellow-300" },
  { name: "Torta Chocolate", price: "$3.200", points: "+150", icon: "🍰", color: "from-amber-200 to-amber-300" },
  { name: "Cappuccino", price: "$2.000", points: "+100", icon: "☕", color: "from-amber-100 to-amber-200" }
] as const;

const ProductFeed = ({ listVariants, shouldAnimate }: ProductFeedProps) => {
  return (
    <div className="flex-1 overflow-hidden relative mask-image-bottom">
      <m.div variants={listVariants} animate="animate" className="flex flex-col gap-4 pb-32">
        <FeedItem
          type="purchase"
          name="Café Premium"
          price="$2.500"
          points="+120"
          shouldAnimate={shouldAnimate}
        />
        <FeedItem
          type="reward"
          name="Descuento 20%"
          price="500 pts"
        />
        {FILLER_ITEMS.map((item) => (
          <FeedItem
            key={item.name}
            type="filler"
            name={item.name}
            price={item.price}
            points={item.points}
            icon={item.icon}
            color={item.color}
          />
        ))}
      </m.div>
      {/* Fade bottom */}
      <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-[var(--lp-neutral-50)] to-transparent z-10" />
    </div>
  );
};

export default ProductFeed;

