"use client";

import { useSidebar } from "@/context/SideBarContext"; 
import { useComercioEncargado } from "@/hooks/useComercioEncargado";
import { Menu } from "lucide-react";

export default function EncargadoLayout({ children }: { children: React.ReactNode }) {
    const { isExpanded, toggleSidebar } = useSidebar();
    
    // Este hook dispara el fetch de los datos del comercio
    useComercioEncargado();

    return (
        <main className={`ml-0 min-h-screen bg-[var(--violet-50)] transition-all duration-300 w-full ${isExpanded ? 'md:ml-80 md:w-[calc(100vw-320px)]' : 'md:ml-20 md:w-[calc(100vw-80px)]'}`}>
            {/* Botón hamburguesa para mobile - solo visible cuando sidebar está cerrado */}
            {!isExpanded && (
                <button
                    onClick={toggleSidebar}
                    className="fixed top-4 left-4 z-[9901] md:hidden p-2 rounded-lg bg-[var(--violet)] text-white shadow-lg hover:bg-[var(--violet)]/90 transition-colors"
                    aria-label="Abrir menú"
                >
                    <Menu className="w-6 h-6" />
                </button>
            )}
            <div className="w-full px-4 md:px-8 py-8 pt-16 md:pt-8">
                {children}
            </div>
        </main>
    );
}