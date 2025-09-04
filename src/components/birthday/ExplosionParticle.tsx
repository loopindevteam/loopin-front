import { motion } from "framer-motion";

const ExplosionParticle = ({ delay, angle }: { delay: number; angle: number }) => {
    const colors = ['#7b61ff', '#8d76fe', '#ff6b81', '#ff8092', '#f8a5b2'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    return (
        <motion.div
            className="absolute w-2 h-2 rounded-full"
            style={{ backgroundColor: randomColor }}
            initial={{
                x: 0,
                y: 0,
                scale: 0,
                opacity: 1
            }}
            animate={{
                x: Math.cos(angle) * 150,
                y: Math.sin(angle) * 150,
                scale: [0, 1, 0],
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