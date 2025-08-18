import { Target, Users, Heart, Zap, TrendingUp } from "lucide-react";
import Section from "./Section";
import { useState, useEffect } from "react";

const AboutUs = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [currentValueIndex, setCurrentValueIndex] = useState(0);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                }
            },
            { threshold: 0.2 }
        );

        const element = document.getElementById('nosotros');
        if (element) observer.observe(element);

        return () => observer.disconnect();
    }, []);

    // Animated values cycling
    useEffect(() => {
        if (isVisible) {
            const interval = setInterval(() => {
                setCurrentValueIndex((prev) => (prev + 1) % values.length);
            }, 2500);
            return () => clearInterval(interval);
        }
    }, [isVisible]);

    const values = [
        { text: "Innovación", icon: Zap, color: "from-[#7b61ff] to-[#8d76fe]" },
        { text: "Pasión", icon: Heart, color: "from-[#8d76fe] to-[#7b61ff]" },
        { text: "Compromiso", icon: Users, color: "from-[#7b61ff] to-[#c6baff]" },
        { text: "Resultados", icon: TrendingUp, color: "from-[#8d76fe] to-[#7b61ff]" }
    ];

    const stats = [
        { number: "10", label: "Profesionales", delay: "0ms" },
        { number: "10+", label: "Comercios", delay: "200ms" },
        { number: "1", label: "Plataforma Única", delay: "400ms" }
    ];

    return (
        <Section id="nosotros" padding="none" className="my-16 relative">
            {/* Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Grid Pattern */}
                <div className="absolute inset-0 opacity-[0.02]">
                    <div 
                        className="w-full h-full"
                        style={{
                            backgroundImage: `
                                linear-gradient(rgba(123, 97, 255, 0.1) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(123, 97, 255, 0.1) 1px, transparent 1px)
                            `,
                            backgroundSize: '40px 40px'
                        }}
                    ></div>
                </div>

                {/* Radial Gradients */}
                <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-radial from-[#c6baff]/10 to-transparent rounded-full -translate-x-48 -translate-y-48"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-radial from-[#8d76fe]/10 to-transparent rounded-full translate-x-48 translate-y-48"></div>
            </div>

            <div className="grid lg:grid-cols-2 gap-16 xl:gap-20 items-start relative z-10">
                {/* Content Column */}
                <div className={`space-y-8 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
                    {/* Header Badge */}
                    <div className="inline-flex items-center gap-3 bg-gradient-to-r from-[#7b61ff] to-[#8d76fe] text-white px-6 py-3 rounded-2xl text-sm font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                        <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                            <Users className="w-4 h-4" />
                        </div>
                        NUESTRO EQUIPO
                    </div>

                    {/* Main Title */}
                    <div className="space-y-4">
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-[1.1]">
                            Quiénes
                            <span className="bg-gradient-to-r from-[#7b61ff] to-[#8d76fe] bg-clip-text text-transparent block lg:inline lg:ml-3">
                                somos
                            </span>
                        </h2>
                    </div>

                    {/* Description with better spacing */}
                    <div className="space-y-6">
                        <p className={`text-xl text-gray-700 leading-relaxed transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}>
                            Somos un equipo de <span className="font-semibold text-[#7b61ff]">Córdoba</span> conformado por <span className="font-semibold">10 profesionales</span> de distintas disciplinas, unidos por una misión clara: <strong className="text-[#7b61ff]">ayudar a los comercios a crecer.</strong>
                        </p>

                        <p className={`text-lg text-gray-600 leading-relaxed transition-all duration-700 delay-400 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}>
                            Durante meses analizamos el comportamiento de negocios chicos, medianos y grandes —tanto nacionales como internacionales— para entender qué los hace destacar y cómo pueden fidelizar mejor a sus clientes.
                        </p>

                        <p className={`text-lg text-gray-600 leading-relaxed transition-all duration-700 delay-600 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}>
                            Así nació <strong className="text-[#7b61ff] font-bold">Loopin</strong>, una plataforma única en el país, pensada para premiar la lealtad de los clientes y potenciar las ventas de los comercios.
                        </p>
                    </div>

                    {/* Stats Grid - Más uniforme */}
                    <div className={`transition-all duration-1000 delay-800 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        <div className="grid grid-cols-3 gap-4">
                            {stats.map((stat, index) => (
                                <div 
                                    key={index}
                                    className="group cursor-pointer"
                                    style={{ animationDelay: stat.delay }}
                                >
                                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 group-hover:scale-105 border border-gray-100/50 text-center h-28 flex flex-col justify-center">
                                        <div className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-[#7b61ff] to-[#8d76fe] bg-clip-text text-transparent mb-2">
                                            {stat.number}
                                        </div>
                                        <div className="text-xs lg:text-sm text-gray-600 font-medium leading-tight">
                                            {stat.label}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Values Section */}
                    <div className={`transition-all duration-1000 delay-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        <h4 className="text-lg font-semibold text-gray-800 mb-6">Nuestros Valores:</h4>
                        <div className="grid grid-cols-2 gap-3">
                            {values.map((value, index) => {
                                const Icon = value.icon;
                                const isActive = index === currentValueIndex;
                                
                                return (
                                    <div 
                                        key={index}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-2xl border-2 transition-all duration-500 cursor-pointer ${
                                            isActive 
                                                ? `bg-gradient-to-r ${value.color} text-white border-transparent shadow-lg scale-105` 
                                                : 'bg-white/80 text-gray-700 border-gray-200/50 hover:border-[#c6baff] hover:shadow-md hover:bg-white'
                                        }`}
                                    >
                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isActive ? 'bg-white/20' : 'bg-[#c6baff]/20'}`}>
                                            <Icon className={`w-4 h-4 transition-all duration-300 ${isActive ? 'text-white animate-pulse' : 'text-[#7b61ff]'}`} />
                                        </div>
                                        <span className="font-medium text-sm">{value.text}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Visual Column */}
                <div className={`space-y-8 transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
                    {/* Video Section - Igual que el original */}
                    <div className="relative group">
                        {/* Phone mockup container */}
                        <div className="relative bg-gradient-to-br from-gray-900 to-black rounded-[2.5rem] p-3 shadow-2xl transform group-hover:scale-105 transition-all duration-500 mx-auto max-w-xs">
                            {/* Screen */}
                            <div className="bg-black rounded-[2rem] overflow-hidden aspect-[9/16] relative">
                                {/* Video auto-play */}
                                <video 
                                    className="w-full h-full object-cover"
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                >
                                    <source src="/video-1.mp4" type="video/mp4" />
                                    Tu navegador no soporta el elemento video.
                                </video>
                            </div>

                            {/* Phone details */}
                            <div className="absolute top-6 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-gray-800 rounded-full"></div>
                            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gray-800 rounded-full"></div>
                        </div>
                    </div>

                    {/* Vision Card - Estructura mejorada con colores originales */}
                    <div className="relative">
                        {/* Background blur effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#7b61ff]/10 to-[#8d76fe]/10 rounded-3xl blur-xl transform scale-105"></div>

                        <div className="relative bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 overflow-hidden">
                            {/* Vision Header */}
                            <div className="bg-gradient-to-r from-[#7b61ff] to-[#8d76fe] p-8 text-white relative overflow-hidden">
                                {/* Geometric background elements */}
                                <div className="absolute inset-0 opacity-10">
                                    <div className="absolute top-4 right-4 w-16 h-16 border-2 border-white rotate-45"></div>
                                    <div className="absolute bottom-4 left-4 w-12 h-12 bg-white/20 rounded-full"></div>
                                    <div className="absolute top-1/2 left-1/2 w-8 h-8 border border-white rotate-12 transform -translate-x-1/2 -translate-y-1/2"></div>
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.3),transparent_50%)]"></div>
                                </div>
                                
                                <div className="relative z-10">
                                    <div className="flex items-center mb-6">
                                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mr-4 border border-white/20">
                                            <Target className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-2xl font-bold">Nuestra Visión</h3>
                                    </div>
                                    <p className="text-base leading-relaxed text-white/95">
                                        Ser la plataforma de fidelización más elegida por los comercios de Argentina, conectando a miles de personas con beneficios, recompensas y experiencias únicas.
                                    </p>
                                </div>
                            </div>

                            {/* Bottom Section */}
                            <div className="p-8">
                                <div className="flex items-center justify-center">
                                    <div className="inline-flex items-center gap-3 bg-gradient-to-r from-[#c6baff]/20 to-[#8d76fe]/20 px-6 py-4 rounded-2xl border border-[#c6baff]/30">
                                        <div className="w-10 h-10 bg-[#c6baff]/20 rounded-xl flex items-center justify-center">
                                            <Heart className="w-5 h-5 text-[#7b61ff]" />
                                        </div>
                                        <p className="text-lg font-semibold text-[#7b61ff]">
                                            Cada compra suma, cada cliente vuelve, cada comercio crece.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom Animations */}
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-20px) rotate(5deg); }
                }
                @keyframes float-delayed {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-15px) rotate(-3deg); }
                }
                @keyframes pulse-slow {
                    0%, 100% { opacity: 0.3; transform: scale(1); }
                    50% { opacity: 0.6; transform: scale(1.05); }
                }
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
                
                .animate-float {
                    animation: float 6s ease-in-out infinite;
                }
                .animate-float-delayed {
                    animation: float-delayed 8s ease-in-out infinite;
                    animation-delay: 2s;
                }
                .animate-pulse-slow {
                    animation: pulse-slow 4s ease-in-out infinite;
                }
                .animate-shimmer {
                    animation: shimmer 2s ease-in-out infinite;
                }
                .bg-gradient-radial {
                    background: radial-gradient(circle, var(--tw-gradient-stops));
                }
            `}</style>
        </Section>
    );
};

export default AboutUs;