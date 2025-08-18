import { Gift, Star, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Section from "./Section";
import CardAbout from "./CardAbout";

const About = () => {
    const [isVisible, setIsVisible] = useState(false);
    const sectionRef = useRef<HTMLDivElement>(null);

    const cardsData = [
        {
            icon: Users,
            title: "Registro Simple",
            description: "Registrate en segundos y empezá a sumar puntos desde tu primera compra. Fácil, rápido y sin complicaciones.",
            gradientDirection: "normal" as const
        },
        {
            icon: Star,
            title: "Acumulá Puntos",
            description: "Cada compra suma. Cuanto más elegís tus comercios favoritos, más beneficios obtenés.",
            gradientDirection: "reverse" as const
        },
        {
            icon: Gift,
            title: "Canjeá Recompensas",
            description: "Usá tus puntos para conseguir premios, regalos y beneficios exclusivos en los comercios que más te gustan.",
            gradientDirection: "normal" as const
        }
    ];

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                }
            },
            {
                threshold: 0.1, // Trigger when 10% of the section is visible
                rootMargin: '-50px 0px', // Trigger a bit before the section is fully visible
            }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => {
            if (sectionRef.current) {
                observer.unobserve(sectionRef.current);
            }
        };
    }, []);

    return (
        <div ref={sectionRef}>
            <Section
                id="que-hacemos"
                padding="none"
                title="Conectamos comercios con sus clientes"
                titleHighlight="recompensando cada compra"
            >
                <div className={`text-start lg:text-center mb-10 transition-all duration-1000 ease-out ${
                    isVisible 
                        ? 'opacity-100 translate-y-0' 
                        : 'opacity-0 translate-y-8'
                }`}>
                    <div className={`inline-block bg-gradient-to-r from-[var(--violet)] to-[var(--rose)] text-white px-6 py-2 rounded-full text-sm font-semibold mb-6 transition-all duration-800 ease-out ${
                        isVisible 
                            ? 'opacity-100 translate-y-0 scale-100' 
                            : 'opacity-0 translate-y-4 scale-95'
                    }`}>
                        ¿CÓMO FUNCIONA?
                    </div>
                    <p className={`text-lg text-[var(--black)] max-w-3xl mx-auto leading-relaxed transition-all duration-1000 ease-out delay-200 ${
                        isVisible 
                            ? 'opacity-100 translate-y-0' 
                            : 'opacity-0 translate-y-6'
                    }`}>
                        Un sistema de fidelización simple, efectivo y pensado para que
                        vuelvan.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mb-20">
                    {cardsData.map((card, index) => (
                        <div
                            key={index}
                            className={`transition-all duration-800 ease-out ${
                                isVisible 
                                    ? 'opacity-100 translate-y-0' 
                                    : 'opacity-0 translate-y-12'
                            }`}
                            style={{
                                transitionDelay: `${400 + index * 200}ms`
                            }}
                        >
                            <CardAbout
                                icon={card.icon}
                                title={card.title}
                                description={card.description}
                                gradientDirection={card.gradientDirection}
                            />
                        </div>
                    ))}
                </div>
            </Section>
        </div>
    );
};

export default About;