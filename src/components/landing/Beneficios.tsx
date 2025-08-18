import { Star, TrendingUp, Heart, Gift, BarChart3, Repeat } from "lucide-react";
import Section from "./Section";
import BenefitItem from "./BenefitItem";
// import Image from "next/image";

const Beneficios = () => {
    
    const clienteBenefits = [
        {
            icon: Star,
            title: "Canje de puntos",
            description: "Sumá con cada compra y canjeá por productos, regalos y beneficios en tus comercios favoritos.",
            gradientDirection: "normal" as const
        },
        {
            icon: Gift,
            title: "Regalos y beneficios especiales",
            description: "En tu cumpleaños recibís regalos, códigos para canjear cosas gratis y acceso a sorteos exclusivos todos los lunes.",
            gradientDirection: "reverse" as const
        },
        {
            icon: Heart,
            title: "Promos solo para vos",
            description: "Descuentos, experiencias y sorpresas diseñadas para los que usan Loopin todos los días.",
            gradientDirection: "normal" as const
        }
    ];

    const comercioBenefits = [
        {
            icon: Repeat,
            title: "Clientes que vuelven",
            description: "Aumentá la frecuencia de visitas y convertí ventas sueltas en relaciones duraderas.",
            gradientDirection: "normal" as const
        },
        {
            icon: BarChart3,
            title: "Datos que venden",
            description: "Accedé a estadísticas de consumo, comportamiento y preferencias para tomar mejores decisiones.",
            gradientDirection: "reverse" as const
        },
        {
            icon: TrendingUp,
            title: "Más ingresos",
            description: "Fidelizá, segmentá y activá campañas con resultados. Más lealtad, más tickets, más ventas.",
            gradientDirection: "normal" as const
        }
    ];

    return (
        <Section
            id="beneficios"
            padding="none"
            title="Beneficios para"
            titleHighlight="todos"
            badge="BENEFICIOS"
            className="mb-20"
        >
            {/* Background decorativo animado */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-gradient-to-r from-violet-100/30 to-transparent rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-gradient-to-l from-rose-100/30 to-transparent rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-violet-50/20 to-rose-50/20 rounded-full blur-2xl animate-pulse" style={{animationDelay: '2s'}}></div>
            </div>

            {/* Header */}
            <div className="relative text-center mb-16 animate-fade-in">
                <p className="text-lg text-[var(--black)] max-w-3xl mx-auto text-left lg:text-center mb-8 opacity-0 animate-slide-up" style={{animationDelay: '0.3s', animationFillMode: 'forwards'}}>
                    Una plataforma que premia tanto a los clientes como a los comercios.
                </p>
            </div>

            {/* Benefits Grid */}
            <div className="relative grid lg:grid-cols-2 gap-20">
                {/* Para Clientes */}
                <div className="space-y-10 opacity-0 animate-slide-up" style={{animationDelay: '0.6s', animationFillMode: 'forwards'}}>
                    <div className="text-left">
                        <div className="inline-flex items-center gap-2 mb-4">
                            <h3 className="text-2xl sm:text-2xl md:text-3xl lg:text-3xl xl:text-3xl font-bold bg-gradient-to-r from-[var(--violet)] to-[var(--rose)] bg-clip-text text-transparent">
                                Para Clientes
                            </h3>
                        </div>
                        <div className="w-24 h-1 bg-gradient-to-r from-[var(--violet)] to-[var(--rose)] rounded-full mb-8 animate-expand"></div>
                    </div>

                    <div className="space-y-6">
                        {clienteBenefits.map((benefit, index) => (
                            <div 
                                key={index} 
                                className="transform hover:scale-105 transition-all duration-500 hover:shadow-xl opacity-0 animate-slide-up"
                                style={{ 
                                    animationDelay: `${0.8 + (index * 0.2)}s`, 
                                    animationFillMode: 'forwards'
                                }}
                            >
                                <div className="relative bg-white/70 backdrop-blur-sm border border-gray-100/50 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 min-h-[170px] group">
                                    <div className="absolute inset-0 bg-gradient-to-br from-violet-50/20 to-rose-50/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                    <div className="absolute inset-0 bg-gradient-to-br from-violet-100/10 to-rose-100/10 rounded-2xl transform scale-0 group-hover:scale-100 transition-transform duration-500"></div>
                                    <div className="relative z-10">
                                        <BenefitItem
                                            icon={benefit.icon}
                                            title={benefit.title}
                                            description={benefit.description}
                                            gradientDirection={benefit.gradientDirection}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Para Comercios */}
                <div className="space-y-10 opacity-0 animate-slide-up" style={{animationDelay: '1.0s', animationFillMode: 'forwards'}}>
                    <div className="text-left">
                        <div className="inline-flex items-center gap-2 mb-4">
                            <h3 className="text-2xl sm:text-2xl md:text-3xl lg:text-3xl xl:text-3xl font-bold bg-gradient-to-r from-[var(--violet)] to-[var(--rose)] bg-clip-text text-transparent">
                                Para Comercios
                            </h3>
                        </div>
                        <div className="w-24 h-1 bg-gradient-to-r from-[var(--rose)] to-[var(--violet)] rounded-full mb-8 animate-expand" style={{animationDelay: '0.2s'}}></div>
                    </div>

                    <div className="space-y-6">
                        {comercioBenefits.map((benefit, index) => (
                            <div 
                                key={index} 
                                className="transform hover:scale-105 transition-all duration-500 hover:shadow-xl opacity-0 animate-slide-up"
                                style={{ 
                                    animationDelay: `${1.2 + (index * 0.2)}s`, 
                                    animationFillMode: 'forwards'
                                }}
                            >
                                <div className="relative bg-white/70 backdrop-blur-sm border border-gray-100/50 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 min-h-[170px] group">
                                    <div className="absolute inset-0 bg-gradient-to-br from-rose-50/20 to-violet-50/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                    <div className="absolute inset-0 bg-gradient-to-br from-rose-100/10 to-violet-100/10 rounded-2xl transform scale-0 group-hover:scale-100 transition-transform duration-500"></div>
                                    <div className="relative z-10">
                                        <BenefitItem
                                            icon={benefit.icon}
                                            title={benefit.title}
                                            description={benefit.description}
                                            gradientDirection={benefit.gradientDirection}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes slide-up {
                    from { 
                        opacity: 0; 
                        transform: translateY(30px); 
                    }
                    to { 
                        opacity: 1; 
                        transform: translateY(0); 
                    }
                }

                @keyframes expand {
                    from { width: 0; }
                    to { width: 6rem; }
                }

                @keyframes expand-center {
                    from { width: 0; }
                    to { width: 4rem; }
                }

                .animate-fade-in {
                    animation: fade-in 0.8s ease-out;
                }

                .animate-slide-up {
                    animation: slide-up 0.8s ease-out;
                }

                .animate-expand {
                    animation: expand 1s ease-out forwards;
                }

                .animate-expand-center {
                    animation: expand-center 1s ease-out forwards;
                }
            `}</style>
        </Section>
    );
};

export default Beneficios;