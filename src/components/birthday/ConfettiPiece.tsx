"use client";
import { useState } from "react";
import { m } from "framer-motion";

const COLORS = ['#7b61ff', '#8d76fe', '#ff6b81', '#ff8092', '#f8a5b2', '#FFD700', '#4ECDC4'];

function createPieceMotion(delay: number) {
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 400;
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
    const randomX = Math.random() * viewportWidth;
    const driftX = (Math.random() - 0.5) * 280;
    const duration = 3.2 + Math.random() * 1.6;

    return {
        randomColor,
        randomX,
        xKeyframes: [0, driftX * 0.55, driftX * -0.25, driftX] as number[],
        randomDelay: delay + Math.random() * 0.35,
        endY: viewportHeight + 70 + Math.random() * 120,
        duration,
        rotate: 360 * (2 + Math.random() * 2),
    };
}

const ConfettiPiece = ({ delay, type = "square" }: { delay: number; type?: "square" | "circle" | "star" }) => {
    const [piece] = useState(() => createPieceMotion(delay));

    return (
        <m.div
            className={`absolute w-3 h-3 ${type === "circle" ? "rounded-full" : type === "star" ? "rounded-sm rotate-45" : "rounded-sm"}`}
            initial={{
                y: 0,
                x: 0,
                rotate: 0,
                opacity: 1,
                scale: 0.95,
            }}
            animate={{
                y: piece.endY,
                x: piece.xKeyframes,
                rotate: piece.rotate,
                opacity: 0,
                scale: [0.95, 1, 1, 0.9],
            }}
            transition={{
                delay: piece.randomDelay,
                y: { duration: piece.duration, ease: "easeIn" },
                x: { duration: piece.duration * 0.95, ease: "linear" },
                rotate: { duration: piece.duration, ease: "linear" },
                opacity: { duration: piece.duration, ease: "easeIn" },
                scale: { duration: piece.duration, times: [0, 0.15, 0.7, 1] },
            }}
            style={{
                left: piece.randomX,
                top: -20,
                backgroundColor: piece.randomColor,
            }}
        />
    );
};

export default ConfettiPiece;
