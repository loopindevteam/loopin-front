import React from "react";
import { motion } from "framer-motion";
import { Wallet, Users, TrendingUp } from "lucide-react";

interface Props {
    montoGenerado: number;
    montoRecurrentes: number;
    recurrentesPct: number;
}

const formatARS = (value: number) => {
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    }).format(value);
};

export const DashboardHeroMetrics: React.FC<Props> = ({ montoGenerado, montoRecurrentes, recurrentesPct }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 h-full">
            {/* KPI 1 - Principal con fondo oscuro y chart decorativo */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="md:col-span-8 p-6 rounded-3xl bg-[var(--violet)] text-white shadow-xl overflow-hidden relative flex flex-col justify-between h-full"
            >
                {/* Decorative background chart (Smooth curve) */}
                <svg className="absolute bottom-0 left-0 w-full h-2/3 opacity-30 pointer-events-none" preserveAspectRatio="none" viewBox="0 0 400 100">
                    <path d="M0,100 L0,60 C50,40 100,80 150,50 C200,20 250,70 300,40 C350,10 380,30 400,20 L400,100 Z" fill="url(#hero-gradient)" />
                    <defs>
                        <linearGradient id="hero-gradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                </svg>
                
                <h2 className="text-white text-base font-medium mb-2 flex items-center gap-2 relative z-10 w-max">
                    <Wallet size={20} />
                    Monto Generado Total
                </h2>
                <div className="flex items-end justify-between relative z-10 mt-auto">
                    <div className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-none">
                        {formatARS(montoGenerado)}
                    </div>
                    <div className="flex items-center gap-1 bg-white/20 px-3 py-1.5 rounded-full text-sm font-bold backdrop-blur-md">
                        <TrendingUp size={16} /> +12%
                    </div>
                </div>
            </motion.div>

            {/* KPI 2 - Secundario */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="md:col-span-4 p-5 rounded-3xl border-2 border-[var(--violet-0)] bg-white shadow-md flex flex-col justify-between relative overflow-hidden h-full"
            >
                <h3 className="text-[var(--violet)] text-base font-medium flex items-center gap-2 relative z-10">
                    <Users size={18} strokeWidth={2}/>
                    Ingresos Recurrentes
                </h3>
                <div className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight relative z-10 my-2">
                    {formatARS(montoRecurrentes)}
                </div>
                
                <div className="flex flex-col gap-2 mt-auto relative z-10">
                    <div className="w-full bg-[var(--violet-0)] h-3 rounded-full overflow-hidden">
                        <div className="bg-[var(--violet)] h-full rounded-full transition-all duration-1000" style={{ width: `${recurrentesPct}%` }} />
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="text-[var(--violet)] text-sm font-black whitespace-nowrap">
                            {recurrentesPct.toFixed(1)}%
                        </div>
                        <span className="text-gray-800 text-xs font-bold uppercase tracking-wider truncate">del monto total</span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
