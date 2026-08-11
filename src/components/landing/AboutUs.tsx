'use client';

import React, { useState, useEffect, useRef } from 'react';
import Section from './Section';
import { m, useInView } from 'framer-motion';

interface PhoneMockupProps {
    videoSrc: string;
    shouldAnimate?: boolean;
    className?: string;
}

const STATS = [
    { value: 500, label: 'Comercios' },
    { value: '85%', label: 'De los clientes, vuelven' },
    { value: '92%', label: 'Rentabilidad' },
] as const;

interface AnimatedCounterProps {
    value: number | string;
    duration?: number;
    className?: string;
}

const AnimatedCounter = ({
    value,
    duration = 2.5,
    className = '',
}: AnimatedCounterProps) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-50px' });
    const hasAnimated = useRef(false);

    const isPercentage = typeof value === 'string' && value.includes('%');
    const numericValue = isPercentage
        ? parseInt(value.replace('%', ''), 10)
        : typeof value === 'number'
          ? value
          : parseInt(String(value), 10);
    const isAnimatable = !Number.isNaN(numericValue);

    useEffect(() => {
        if (!isInView || hasAnimated.current || !isAnimatable) return;

        hasAnimated.current = true;
        const startTime = Date.now();
        const endValue = numericValue;

        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(endValue * easeOutQuart));

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setCount(endValue);
            }
        };

        requestAnimationFrame(animate);
    }, [isInView, numericValue, duration, isAnimatable]);

    if (!isAnimatable) {
        return (
            <span ref={ref} className={className}>
                {value}
            </span>
        );
    }

    const displayValue = isPercentage ? `${count}%` : count;

    return (
        <span ref={ref} className={className}>
            {displayValue}
        </span>
    );
};

const PhoneMockup = ({
    videoSrc,
    shouldAnimate = true,
    className = '',
}: PhoneMockupProps) => {
    return (
        <div className={`relative ${className}`}>
            <div
                className="pointer-events-none absolute left-1/2 top-1/2 h-[85%] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-3xl"
                style={{ background: 'var(--lp-gradient-brand)' }}
                aria-hidden
            />

            <m.div
                initial={
                    shouldAnimate ? { opacity: 0, y: 48, scale: 0.96 } : { opacity: 1, y: 0 }
                }
                whileInView={
                    shouldAnimate ? { opacity: 1, y: 0, scale: 1 } : undefined
                }
                viewport={{ once: true, margin: '-50px' }}
                className="relative mx-auto w-[280px] sm:w-[300px] lg:w-[340px] aspect-[9/18] bg-black rounded-[3rem] p-[10px] ring-1 ring-white/15 shadow-[0_30px_80px_-20px_rgba(91,33,182,0.45)]"
                animate={{
                    y: [0, -10, 0],
                }}
                transition={{
                    opacity: { duration: 0.9, ease: [0.215, 0.61, 0.355, 1] },
                    scale: { duration: 0.9, ease: [0.215, 0.61, 0.355, 1] },
                    y: {
                        duration: 4.5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 1,
                    },
                }}
            >
                <div className="pointer-events-none absolute inset-0 z-20 rounded-[3rem] shadow-[inset_0_0_20px_rgba(255,255,255,0.1)]" />
                <div className="relative z-10 h-full w-full overflow-hidden rounded-[2.3rem] bg-black">
                    <video
                        src={videoSrc}
                        className="h-full w-full object-cover"
                        autoPlay
                        muted
                        loop
                        playsInline
                        aria-label="Video del equipo Loopin"
                    />
                </div>
            </m.div>
        </div>
    );
};

const TeamVisionSection = () => {
    return (
        <Section
            id="nosotros"
            variant="transparent"
            padding="none"
            className="!min-h-0 sm:!min-h-0 pt-16 sm:pt-20 md:pt-24 lg:pt-28 pb-16 sm:pb-20 md:pb-24 lg:pb-28 overflow-hidden"
        >
            <div className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8 xl:gap-10">
                <m.div
                    className="relative z-10 order-1 flex flex-col justify-center lg:col-span-6 xl:col-span-5"
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-50px' }}
                    transition={{ duration: 0.75, ease: [0.215, 0.61, 0.355, 1] }}
                >
                    <h2 className="text-4xl font-bold leading-[1.1] tracking-tight text-[var(--black)] md:text-5xl lg:text-[3.25rem]">
                        Nuestro equipo{' '}
                        <span
                            className="bg-clip-text text-transparent"
                            style={{ backgroundImage: 'var(--lp-gradient-brand)' }}
                        >
                            y visión
                        </span>
                    </h2>

                    <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--gray-600)] md:text-lg">
                        Un equipo de 10 personas unidas para{' '}
                        <span className="font-medium text-[var(--black)]">
                            ayudar a los comercios a crecer
                        </span>
                        . Así nació{' '}
                        <span className="font-semibold text-[var(--violet)]">Loopin</span>:
                        fidelización simple, pensada para potenciar tus ventas en Argentina.
                    </p>

                    <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-5">
                        {STATS.map((stat, index) => (
                            <m.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-40px' }}
                                transition={{
                                    duration: 0.55,
                                    delay: 0.15 + index * 0.08,
                                    ease: [0.215, 0.61, 0.355, 1],
                                }}
                                className="rounded-2xl bg-[var(--lp-brand-50)]/80 px-3 py-4 sm:px-4 sm:py-5 ring-1 ring-[var(--violet)]/10"
                            >
                                <AnimatedCounter
                                    value={stat.value}
                                    duration={2.2}
                                    className="block text-2xl font-bold tracking-tight text-[var(--violet)] sm:text-3xl md:text-4xl"
                                />
                                <span className="mt-1.5 block text-[10px] font-medium uppercase leading-snug tracking-wide text-[var(--gray-500)] sm:text-xs">
                                    {stat.label}
                                </span>
                            </m.div>
                        ))}
                    </div>
                </m.div>

                <div className="relative order-2 flex items-center justify-center lg:col-span-6 xl:col-span-7 lg:justify-end">
                    <PhoneMockup videoSrc="/video-1.mp4" shouldAnimate />
                </div>
            </div>
        </Section>
    );
};

export default TeamVisionSection;
