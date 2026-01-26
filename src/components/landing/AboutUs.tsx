'use client';

import React, { useState, useEffect, useRef } from 'react';
import Section from './Section';
import { motion, useInView } from 'framer-motion';

// --- PhoneMockup Component ---
interface PhoneMockupProps {
    videoSrc: string;
    shouldAnimate?: boolean;
    className?: string;
}

const STATS = [
    {
        value: 500,
        label: 'Comercios'
    },
    {
        value: '85%',
        label: 'De los clientes, vuelven'
    },
    {
        value: '92%',
        label: 'Rentabilidad'
    }
]

// --- AnimatedCounter Component ---
interface AnimatedCounterProps {
    value: number | string;
    duration?: number;
    className?: string;
}

const AnimatedCounter = ({ value, duration = 2.5, className = "" }: AnimatedCounterProps) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: false, margin: "-50px" });
    const hasAnimated = useRef(false);

    useEffect(() => {
        if (!isInView || hasAnimated.current) return;

        hasAnimated.current = true;

        // Parse value: handle both numbers and percentages
        const isPercentage = typeof value === 'string' && value.includes('%');
        const numericValue = isPercentage 
            ? parseInt(value.replace('%', '')) 
            : typeof value === 'number' 
                ? value 
                : parseInt(String(value));

        if (isNaN(numericValue)) {
            // If value is not numeric, display it as-is
            setCount(typeof value === 'number' ? value : 0);
            return;
        }

        // Animation settings
        const startTime = Date.now();
        const startValue = 0;
        const endValue = numericValue;

        const animate = () => {
            const now = Date.now();
            const elapsed = (now - startTime) / 1000; // in seconds
            const progress = Math.min(elapsed / duration, 1);

            // Easing function for smooth animation
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const currentValue = Math.floor(startValue + (endValue - startValue) * easeOutQuart);

            setCount(currentValue);

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Ensure final value is set
                setCount(endValue);
            }
        };

        requestAnimationFrame(animate);
    }, [isInView, value, duration]);

    // Format the display value
    const displayValue = typeof value === 'string' && value.includes('%')
        ? `${count}%`
        : count;

    return (
        <span ref={ref} className={className}>
            {displayValue}
        </span>
    );
};

export const PhoneMockup = ({ videoSrc, shouldAnimate = true, className = "" }: PhoneMockupProps) => {
    const [isStraight, setIsStraight] = useState(false);
    const [isMobile, setIsMobile] = useState(true);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 1024); // lg breakpoint
        };
        
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    return (
        <div className={`relative ${className}`}>
            {/* Container for animation targeting */}
            <motion.div
                initial={shouldAnimate ? { opacity: 0, y: 40 } : { opacity: 1, y: 0 }}
                whileInView={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: false, margin: "-50px" }}
                // Aspect ratio tuned to 9/18 for a more realistic modern smartphone look
                className="relative mx-auto w-[280px] sm:w-[320px] aspect-[9/18] bg-black rounded-[3rem] p-[10px] ring-1 ring-white/10 shadow-2xl cursor-pointer lg:cursor-default"
                style={{ willChange: 'transform, opacity' }}
                onHoverStart={() => isMobile && setIsStraight(true)}
                onHoverEnd={() => isMobile && setIsStraight(false)}
                onTouchStart={() => isMobile && setIsStraight(true)}
                onTouchEnd={() => {
                    if (isMobile) {
                        setTimeout(() => setIsStraight(false), 1000);
                    }
                }}
                animate={{
                    rotate: isMobile ? (isStraight ? 0 : -12) : 0, // Diagonal solo en mobile, derecho en desktop
                }}
                transition={{
                    opacity: {
                        duration: 1.2,
                        ease: [0.215, 0.61, 0.355, 1],
                        delay: 0.2
                    },
                    y: {
                        duration: 1.2,
                        ease: [0.215, 0.61, 0.355, 1],
                        delay: 0.2
                    },
                    rotate: {
                        duration: 0.6,
                        ease: [0.215, 0.61, 0.355, 1]
                    }
                }}
            >
                {/* Glossy bezel effect */}
                <div className="absolute inset-0 rounded-[3rem] pointer-events-none shadow-[inset_0_0_20px_rgba(255,255,255,0.1)] z-20"></div>

                {/* Screen */}
                <div className="relative w-full h-full bg-black rounded-[2.3rem] overflow-hidden z-10">
                    <video
                        src={videoSrc}
                        className="w-full h-full object-cover"
                        autoPlay
                        muted
                        loop
                        playsInline
                    />
                </div>
            </motion.div>
        </div>
    );
};

// --- Main Component ---
const TeamVisionSection = () => {
    return (
        <Section
            id="nosotros"
            padding="none"
            className="pb-16 sm:pb-20 md:pb-24 lg:pb-32"
        >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

                {/* Columna A: Texto + Stats */}
                <motion.div
                    className="flex flex-col justify-center space-y-8 lg:pr-8"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, margin: "-50px" }}
                    transition={{ duration: 0.8, ease: [0.215, 0.61, 0.355, 1] }}
                >
                    {/* Header Group */}
                    <div className="space-y-6">
                        <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 leading-tight">
                            Nuestro equipo <br />
                            <span className="text-[var(--violet)]">y visión</span>
                        </h2>

                        {/* Compact text block to ensure height compliance */}
                        <div className="space-y-4 text-base md:text-lg leading-relaxed text-gray-600 font-normal">
                            <p>
                                Somos un equipo multidisciplinario de 10 profesionales apasionados por la tecnología y el marketing, unidos por una misión clara: <span className="text-gray-900 font-medium">ayudar a los comercios a crecer</span>.
                            </p>
                            <p>
                                Analizamos durante meses el comportamiento de negocios de todos los tamaños para entender qué los hace destacar y cómo pueden fidelizar mejor a sus clientes. Así nació <span className="bg-clip-text text-transparent bg-gradient-to-r from-[var(--violet)] to-[var(--violet-600)] font-semibold">Loopin</span>: una plataforma única en Argentina, pensada para potenciar tus ventas.
                            </p>
                        </div>
                    </div>

                    {/* Stats Verticales - Aligned Left */}
                    <div className="flex flex-row gap-8 sm:gap-12 pt-4 border-l-4 border-[var(--violet-100)] pl-6">
                        {
                            STATS.map((stat, index) => (
                                <div key={index} className="flex flex-col">
                                    <AnimatedCounter
                                        value={stat.value}
                                        duration={2.5}
                                        className="text-4xl sm:text-5xl font-bold text-[var(--violet)] tracking-tight leading-none mb-1"
                                    />
                                    <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                                        {stat.label}
                                    </span>
                                </div>
                            ))
                        }
                    </div>
                </motion.div>

                {/* Columna B: Mockup Celular */}
                <div className="flex justify-center lg:justify-end items-center h-full">
                    {/* The phone serves as the visual anchor/height limiter */}
                    <PhoneMockup
                        videoSrc="/video-1.mp4"
                        shouldAnimate={true}
                    />
                </div>

            </div>
        </Section>
    );
};

export default TeamVisionSection;