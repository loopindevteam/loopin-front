import { useHistorialTarjeta } from "@/hooks/useHistorialTarjeta";
import { Calendar, Eye, MoreHorizontal, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";

function formatearFechaTarjeta(fecha: string) {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit'
    });
}

function formatearHoraTarjeta(fecha: string) {
    const date = new Date(fecha);
    return date.toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

interface DorsoCardProps {
    onToggle: () => void;
    isVisible: boolean;
    isFlipping: boolean;
    puntos?: number;
    tarjetaId: number;
}

export function DorsoCard({ onToggle, isVisible, isFlipping, tarjetaId }: DorsoCardProps) {
    const { historial, loading, error } = useHistorialTarjeta({ tarjetaId, enabled: isVisible });

    // Mostrar solo los primeros 2 registros
    const historialLimitado = historial.slice(0, 2);

    return (
        <div
            className={`absolute inset-0 bg-gray-900 py-4 px-6 rounded-lg flex flex-col gap-3 transition-all duration-500 ${isVisible ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
            style={{
                transform: isVisible ? 'rotateY(0deg)' : 'rotateY(180deg)',
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden'
            }}
        >
            {/* Header */}
            <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                    <Calendar size={20} className="text-white/80" />
                    <h3 className="text-lg font-semibold text-white">Historial</h3>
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
                    <Eye className="text-white/60" />
                </button>
            </div>

            {/* Contenido del historial */}
            <div className="flex-1 flex flex-col gap-2">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-white/60 text-sm">Cargando...</p>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-red-300 text-sm">Error al cargar</p>
                    </div>
                ) : historialLimitado.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-white/60 text-sm">Sin movimientos</p>
                    </div>
                ) : (
                    <>
                        {historialLimitado.map((item) => {
                            const esResta = item.his_tar_saldo_nuevo < item.his_tar_saldo_anterior;
                            const puntosMostrar = esResta ? -Math.abs(item.his_tar_puntos_trans) : Math.abs(item.his_tar_puntos_trans);
                            const clasePuntos = esResta ? 'text-red-300' : 'text-green-300';
                            return (
                                <div key={`${item.his_tar_fecha_trans}-${item.tra_tip_nom}`} className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-2">
                                            {esResta ? (
                                                <TrendingDown size={16} className="text-red-300" />
                                            ) : (
                                                <TrendingUp size={16} className="text-green-300" />
                                            )}
                                            <span className="text-white font-medium text-sm">
                                                {item.tra_tip_nom}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-white/60">
                                                {formatearFechaTarjeta(item.his_tar_fecha_trans)}
                                            </p>
                                            <p className="text-xs text-white/60">
                                                {formatearHoraTarjeta(item.his_tar_fecha_trans)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className={`font-bold text-sm ${clasePuntos}`}>
                                            {puntosMostrar > 0 ? '+' : ''}{puntosMostrar}
                                        </span>
                                        <span className="text-white/80 text-xs">
                                            Saldo: {item.his_tar_saldo_nuevo}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>
            {/* Botón Ver más */}
            {historial.length > 1 && (
                <Link
                    className="my-5 flex items-center justify-center gap-2 text-gray-900 hover:text-gray-400 transition-colors"
                    href={`/perfil/credenciales/${tarjetaId}`}
                >
                    <MoreHorizontal size={16} className="text-gray-900" />
                    <span className="text-sm font-medium text-gray-900">
                        Ver más ({historial.length - 2})
                    </span>
                </Link>
            )}
        </div>
    );
}