"use client";

import { useRef, useEffect } from "react";
import Section from "./Section";
import useWhp from "./hooks/useWhp";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CallToActionBackground from "@/components/landing/CallToActionBackground";
import CallToActionContent from "@/components/landing/CallToActionContent";

gsap.registerPlugin(ScrollTrigger);

const CallToAction = () => {
    const router = useRouter();
    const { sendMessage } = useWhp();

    const sectionRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const buttonsRef = useRef<HTMLDivElement>(null);
    const imageDesktopRef = useRef<HTMLDivElement>(null);
    const imageMobileRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            const mm = gsap.matchMedia();

            if (imageDesktopRef.current) {
                gsap.set(imageDesktopRef.current, {
                    opacity: 0,
                    scale: 0.95,
                });
            }

            mm.add("(min-width: 1024px)", () => {
                if (titleRef.current) {
                    gsap.set(titleRef.current, {
                        x: -120,
                        opacity: 0,
                        clipPath: "inset(0 100% 0 0)",
                    });
                }

                if (textRef.current) {
                    gsap.set(textRef.current, {
                        x: -120,
                        opacity: 0,
                        clipPath: "inset(0 100% 0 0)",
                    });
                }

                if (buttonsRef.current) {
                    gsap.set(buttonsRef.current, {
                        x: -120,
                        opacity: 0,
                        clipPath: "inset(0 100% 0 0)",
                    });
                }
            });

            mm.add("(max-width: 1023px)", () => {
                if (titleRef.current) {
                    gsap.set(titleRef.current, {
                        y: -30,
                        opacity: 0,
                    });
                }

                if (textRef.current) {
                    gsap.set(textRef.current, {
                        y: -30,
                        opacity: 0,
                    });
                }

                if (buttonsRef.current) {
                    gsap.set(buttonsRef.current, {
                        y: -30,
                        opacity: 0,
                    });
                }
            });

            if (imageMobileRef.current) {
                gsap.set(imageMobileRef.current, {
                    y: 50,
                    opacity: 0,
                    scale: 0.95,
                });
            }

            const mainTimeline = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 85%",
                    once: true,
                    toggleActions: "play none none none",
                },
            });

            if (imageDesktopRef.current) {
                mainTimeline.to(imageDesktopRef.current, {
                    opacity: 1,
                    scale: 1,
                    duration: 1.2,
                    ease: "power3.out",
                }, 0);
            }

            mm.add("(min-width: 1024px)", () => {
                if (titleRef.current) {
                    mainTimeline.to(titleRef.current, {
                        x: 0,
                        opacity: 1,
                        clipPath: "inset(0 0% 0 0)",
                        duration: 1.4,
                        ease: "power3.out",
                    }, 0.3);
                }

                if (textRef.current) {
                    mainTimeline.to(textRef.current, {
                        x: 0,
                        opacity: 1,
                        clipPath: "inset(0 0% 0 0)",
                        duration: 1.4,
                        ease: "power3.out",
                    }, 0.5);
                }

                if (buttonsRef.current) {
                    mainTimeline.to(buttonsRef.current, {
                        x: 0,
                        opacity: 1,
                        clipPath: "inset(0 0% 0 0)",
                        duration: 1.4,
                        ease: "power3.out",
                    }, 0.7);
                }
            });

            mm.add("(max-width: 1023px)", () => {
                if (titleRef.current) {
                    mainTimeline.to(titleRef.current, {
                        y: 0,
                        opacity: 1,
                        duration: 0.8,
                        ease: "power2.out",
                    }, 0.1);
                }

                if (textRef.current) {
                    mainTimeline.to(textRef.current, {
                        y: 0,
                        opacity: 1,
                        duration: 0.8,
                        ease: "power2.out",
                    }, 0.3);
                }

                if (buttonsRef.current) {
                    mainTimeline.to(buttonsRef.current, {
                        y: 0,
                        opacity: 1,
                        duration: 0.8,
                        ease: "power2.out",
                    }, 0.5);
                }
            });

            if (imageMobileRef.current) {
                mainTimeline.to(imageMobileRef.current, {
                    y: 0,
                    opacity: 1,
                    scale: 1,
                    duration: 1.2,
                    ease: "power3.out",
                }, 0.7);

                gsap.to(imageMobileRef.current, {
                    y: -10,
                    duration: 2.5,
                    repeat: -1,
                    yoyo: true,
                    ease: "sine.inOut",
                    delay: 2,
                });
            }
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const modalOpen = () => {
        sendMessage();
    };

    const empezarAhora = () => {
        router.push("/register");
    };

    return (
        <Section
            id="cta-section"
            variant="transparent"
            className="relative overflow-x-hidden overflow-y-visible min-h-screen flex items-center"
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
                onEmpezarAhora={empezarAhora}
                onAgendarDemo={modalOpen}
            />
        </Section>
    );
};

export default CallToAction;
