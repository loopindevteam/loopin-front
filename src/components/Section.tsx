"use client";
import { motion } from "framer-motion";

interface SectionProps {
    id?: string;
    title?: string;
    children: React.ReactNode;
}

export default function Section({ title, children, id }: SectionProps) {
    return (
        <motion.section
            id={id}
            className="mt-1.5 flex w-full flex-col gap-2"
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -60 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
        >
            {title && (
                <h2 className="text-base font-bold text-[var(--violet)] sm:text-lg">
                    {title}
                </h2>
            )}
            {children}
        </motion.section>
    );
}
