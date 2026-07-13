import { EyeOff } from "lucide-react";

interface FrenteCardProps {
    clientNombre: string;
    dni: string;
    tarjeta_nro: string;
    fechaAlta: string;
    onToggle: () => void;
    isVisible: boolean;
    isFlipping: boolean;
    puntos?: number;
}

export function FrenteCard({ onToggle, isVisible, isFlipping, clientNombre, dni, tarjeta_nro, fechaAlta, puntos }: FrenteCardProps) {
    return (
        <div 
            className={`absolute inset-0 bg-gray-900 py-4 px-8 rounded-lg flex flex-col gap-4 items-start justify-center transition-all duration-500 ${
                isVisible ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
            style={{
                transform: isVisible ? 'rotateY(0deg)' : 'rotateY(-180deg)',
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden'
            }}
        >
            <div className="flex w-full items-center justify-between">
                <div className="flex flex-col items-start justify-center">
                    <p className="text-xl font-semibold text-white">{clientNombre}</p>
                    <p className="text-md text-white/70">{dni}</p>
                </div>
                <button type="button" 
                    onClick={onToggle}
                    className="hover:bg-white/10 p-2 rounded-full transition-colors"
                    disabled={isFlipping}
                    style={{ 
                        position: 'relative',
                        zIndex: 30
                    }}
                >
                    <EyeOff className="text-white/60" />
                </button>
            </div>
            
            <div className="flex flex-col items-start w-full">
                <h3 className="text-5xl font-bold text-white mb-2">{tarjeta_nro}</h3>
                <div className="flex items-center gap-1 text-white/80">
                    <span className="text-lg font-medium">{puntos}</span>
                    <p className="text-sm">{puntos === 1 ? "punto" : "puntos"}</p>
                </div>
            </div>

            <div className="flex flex-col items-end justify-center w-full">
                <p className="text-md font-semibold text-white/80">Fecha de alta</p>
                <p className="text-sm text-white">{fechaAlta}</p>
            </div>
        </div>
    );
}