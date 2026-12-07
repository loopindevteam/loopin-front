"use client";

import { useRef, useEffect } from "react";
import Section from "./Section";
import useWhp from "./hooks/useWhp";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CallToActionBackground from "@/components/landing/CallToActionBackground";
import CallToActionContent from "@/components/landing/CallToActionContent";
import { useEncargadoRegisterNavigation } from "@/hooks/register/encargado/useEncargadoRegisterNavigation";
import {
    isCompactLanding,
    onceInViewTrigger,
    prefersReducedMotion,
    shouldDeferReveal,
    SCROLL_REVEAL,
    SCROLL_REVEAL_EASE,
} from "./hooks/scrollReveal";

gsap.registerPlugin(ScrollTrigger);

const CallToAction = () => {
    const { goToStep1 } = useEncargadoRegisterNavigation();
    const { sendMessage } = useWhp();

    const sectionRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const buttonsRef = useRef<HTMLDivElement>(null);
    const imageDesktopRef = useRef<HTMLDivElement>(null);
    const imageMobileRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (prefersReducedMotion() || isCompactLanding()) return;

        const ctx = gsap.context(() => {
            const mm = gsap.matchMedia();

            mm.add("(min-width: 1024px)", () => {
                const image = imageDesktopRef.current;
                const title = titleRef.current;
                const text = textRef.current;
                const buttons = buttonsRef.current;
                if (!title || !text || !buttons) return;

                if (shouldDeferReveal(sectionRef.current)) {
                    gsap.set([title, text, buttons], { opacity: 0, y: 28 });
                    if (image) gsap.set(image, { opacity: 0, scale: 0.95 });
                }

                const tl = gsap.timeline({
                    scrollTrigger: onceInViewTrigger(sectionRef.current),
                });

                if (image) {
                    tl.to(
                        image,
                        {
                            opacity: 1,
                            scale: 1,
                            duration: SCROLL_REVEAL.durationLong,
                            ease: "power3.out",
                        },
                        0
                    );
                }

                tl.to(
                    title,
                    {
                        opacity: 1,
                        y: 0,
                        duration: SCROLL_REVEAL.duration,
                        ease: SCROLL_REVEAL_EASE,
                    },
                    0.28
                );
                tl.to(
                    text,
                    {
                        opacity: 1,
                        y: 0,
                        duration: SCROLL_REVEAL.duration,
                        ease: SCROLL_REVEAL_EASE,
                    },
                    0.48
                );
                tl.to(
                    buttons,
                    {
                        opacity: 1,
                        y: 0,
                        duration: SCROLL_REVEAL.durationShort,
                        ease: SCROLL_REVEAL_EASE,
                    },
                    0.68
                );
            });

            mm.add("(max-width: 1023px)", () => {
                const title = titleRef.current;
                const text = textRef.current;
                const buttons = buttonsRef.current;
                const image = imageMobileRef.current;
                if (!title || !text || !buttons) return;

                if (shouldDeferReveal(sectionRef.current)) {
                    gsap.set([title, text, buttons], { opacity: 0, y: 24 });
                    if (image) gsap.set(image, { opacity: 0, y: 40, scale: 0.96 });
                }

                const tl = gsap.timeline({
                    scrollTrigger: onceInViewTrigger(sectionRef.current),
                });

                tl.to(title, {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.duration,
                    ease: SCROLL_REVEAL_EASE,
                }, 0);
                tl.to(text, {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.durationShort,
                    ease: SCROLL_REVEAL_EASE,
                }, 0.25);
                tl.to(buttons, {
                    opacity: 1,
                    y: 0,
                    duration: SCROLL_REVEAL.durationShort,
                    ease: SCROLL_REVEAL_EASE,
                }, 0.45);

                if (image) {
                    tl.to(
                        image,
                        {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            duration: SCROLL_REVEAL.durationLong,
                            ease: "power3.out",
                        },
                        0.65
                    );

                    gsap.to(image, {
                        y: -10,
                        duration: 2.5,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                        delay: 2.2,
                    });
                }
            });
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const modalOpen = () => {
        sendMessage();
    };

    return (
        <Section
            id="cta-section"
            variant="transparent"
            className="relative overflow-x-hidden overflow-y-visible min-h-0 md:min-h-screen flex items-center"
            padding="lg"
        >
            <CallToActionBackground />
            <CallToActionContent
                sectionRef={sectionRef}
                titleRef={titleRef}
                textRef={textRef}
                buttonsRef={buttonsRef}
                imageDesktopRef={imageDesktopRef}
                imageMobileRef={imageMobileRef}
                onEmpezarAhora={goToStep1}
                onAgendarDemo={modalOpen}
            />
        </Section>
    );
};

export default CallToAction;
