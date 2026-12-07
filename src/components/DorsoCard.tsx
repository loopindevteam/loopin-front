import { useHistorialTarjeta } from "@/hooks/useHistorialTarjeta";
import { Calendar, Eye, MoreHorizontal, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { CredentialCardFace, CredentialCardFaceToggle } from "./CredentialCardFace";
import { formatDateShort, formatTime } from "@/utils/utils";

interface DorsoCardProps {
    onToggle: () => void;
    isVisible: boolean;
    isFlipping: boolean;
    puntos?: number;
    tarjetaId: number;
}

export function DorsoCard({ onToggle, isVisible, isFlipping, tarjetaId }: DorsoCardProps) {
    const { historial, loading, error, refresh } = useHistorialTarjeta({ tarjetaId, enabled: isVisible });

    // Mostrar solo los primeros 2 registros
    const historialLimitado = historial.slice(0, 2);

    return (
        <CredentialCardFace
            isVisible={isVisible}
            hiddenRotation="180deg"
            className="py-4 px-6 flex flex-col gap-3"
        >
            {/* Header */}
            <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                    <Calendar size={20} className="text-white/80" />
                    <h3 className="text-lg font-semibold text-white">Historial</h3>
                </div>
                <CredentialCardFaceToggle
                    onToggle={onToggle}
                    isFlipping={isFlipping}
                    label="Volver al frente de la tarjeta"
                >
                    <Eye className="text-white/60" />
                </CredentialCardFaceToggle>
            </div>

            {/* Contenido del historial */}
            <div className="flex-1 flex flex-col gap-2">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-white/60 text-sm">Cargando...</p>
                    </div>
                ) : error ? (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-center" role="alert">
                        <p className="text-sm text-white/80">No pudimos cargar tus movimientos.</p>
                        <button
                            type="button"
                            onClick={() => void refresh()}
                            className="rounded-[var(--lp-radius-sm)] text-sm font-semibold text-white underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                        >
                            Reintentar
                        </button>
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
                                                {formatDateShort(item.his_tar_fecha_trans)}
                                            </p>
                                            <p className="text-xs text-white/60">
                                                {formatTime(item.his_tar_fecha_trans)}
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
        </CredentialCardFace>
    );
}
