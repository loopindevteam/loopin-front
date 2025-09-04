import { motion } from "framer-motion";

const ConfettiPiece = ({ delay, type = "square" }: { delay: number; type?: "square" | "circle" | "star" }) => {
    const colors = ['#7b61ff', '#8d76fe', '#ff6b81', '#ff8092', '#f8a5b2', '#FFD700', '#4ECDC4'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const randomX = Math.random() * window.innerWidth;
    const randomDelay = delay + Math.random() * 0.5;

    return (
        <motion.div
            className={`absolute w-3 h-3 ${type === "circle" ? "rounded-full" : type === "star" ? "rounded-sm rotate-45" : "rounded-sm"}`}
            initial={{
                y: -20,
                x: randomX,
                rotate: 0,
                opacity: 1,
                scale: 0
            }}
            animate={{
                y: window.innerHeight + 50,
                x: randomX + (Math.random() - 0.5) * 300,
                rotate: 360 * 3,
                opacity: 0,
                scale: [0, 1, 1, 0]
            }}
            transition={{
                duration: 4,
                delay: randomDelay,
                ease: "easeOut"
            }}
            style={{ backgroundColor: randomColor }}
        />
    );
};

export default ConfettiPiece;