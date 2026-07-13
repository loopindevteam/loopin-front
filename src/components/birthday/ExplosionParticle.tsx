import { m } from "framer-motion";

const EXPLOSION_COLORS = ['#7b61ff', '#8d76fe', '#ff6b81', '#ff8092', '#f8a5b2'] as const;

const ExplosionParticle = ({ delay, angle }: { delay: number; angle: number }) => {
    const randomColor = EXPLOSION_COLORS[Math.floor(Math.random() * EXPLOSION_COLORS.length)];

    return (
        <m.div
            className="absolute w-2 h-2 rounded-full"
            style={{ backgroundColor: randomColor }}
            initial={{
                x: 0,
                y: 0,
                scale: 0.95,
                opacity: 1
            }}
            animate={{
                x: Math.cos(angle) * 150,
                y: Math.sin(angle) * 150,
                scale: [0.95, 1, 0.95],
                opacity: [1, 1, 0]
            }}
            transition={{
                duration: 1.2,
                delay: delay,
                ease: "easeOut"
            }}
        />
    );
};

export default ExplosionParticle;