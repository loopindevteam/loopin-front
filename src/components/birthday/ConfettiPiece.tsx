"use client";
import { useState } from "react";
import { m } from "framer-motion";

const COLORS = ['#7b61ff', '#8d76fe', '#ff6b81', '#ff8092', '#f8a5b2', '#FFD700', '#4ECDC4'];

function createPieceMotion(delay: number) {
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 400;
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
    const randomX = Math.random() * viewportWidth;
    const driftX = randomX + (Math.random() - 0.5) * 300;

    return {
        randomColor,
        randomX,
        driftX,
        randomDelay: delay + Math.random() * 0.5,
        endY: viewportHeight + 50,
    };
}

const ConfettiPiece = ({ delay, type = "square" }: { delay: number; type?: "square" | "circle" | "star" }) => {
    const [motion] = useState(() => createPieceMotion(delay));

    return (
        <m.div
            className={`absolute w-3 h-3 ${type === "circle" ? "rounded-full" : type === "star" ? "rounded-sm rotate-45" : "rounded-sm"}`}
            initial={{
                y: -20,
                x: motion.randomX,
                rotate: 0,
                opacity: 1,
                scale: 0.95,
            }}
            animate={{
                y: motion.endY,
                x: motion.driftX,
                rotate: 360 * 3,
                opacity: 0,
                scale: [0.95, 1, 1, 0.95],
            }}
            transition={{
                duration: 4,
                delay: motion.randomDelay,
                ease: "easeOut",
            }}
            style={{ backgroundColor: motion.randomColor }}
        />
    );
};

export default ConfettiPiece;
