// components/dashboard/RecentSales.tsx
import React, { useState } from 'react';
import { Users, Gift, Star } from 'lucide-react';
import { CanjeClienteReciente, CanjePromocionReciente, CanjePuntosReciente } from '@/types/dashboard';


interface RecentSalesProps {
    canjesClientes: CanjeClienteReciente[];
    canjesPromociones: CanjePromocionReciente[];
    canjesPuntos: CanjePuntosReciente[];
    onViewAll?: () => void;
}

type TabType = 'clientes' | 'promociones' | 'puntos';

export const RecentSales: React.FC<RecentSalesProps> = ({
    canjesClientes,
    canjesPromociones,
    canjesPuntos,
    onViewAll
}) => {
    const [activeTab, setActiveTab] = useState<TabType>('clientes');

    const tabs = [
        {
            id: 'clientes' as TabType,
            label: 'Clientes',
            icon: <Users size={16} />,
            count: canjesClientes.length,
            color: 'text-[var(--violet)]',
            bgColor: 'bg-[var(--violet-0)]',
            borderColor: 'border-[var(--violet)]'
        },
        {
            id: 'promociones' as TabType,
            label: 'Promociones',
            icon: <Gift size={16} />,
            count: canjesPromociones.length,
            color: 'text-[var(--rose)]',
            bgColor: 'bg-[var(--rose-50)]/20',
            borderColor: 'border-[var(--rose)]'
        },
        {
            id: 'puntos' as TabType,
            label: 'Puntos',
            icon: <Star size={16} />,
            count: canjesPuntos.length,
            color: 'text-[var(--skyblue)]',
            bgColor: 'bg-[var(--skyblue)]/10',
            borderColor: 'border-[var(--skyblue)]'
        }
    ];

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('es-AR', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const renderClientesContent = () => (
        <div className="space-y-3">
            {canjesClientes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Users size={32} className="text-[var(--gray-300)] mb-2" />
                    <p className="text-[var(--gray-500)] font-medium">No hay canjes de clientes</p>
                    <p className="text-sm text-[var(--gray-400)]">Los canjes aparecerán aquí</p>
                </div>
            ) :
                (
                    canjesClientes.slice(0, 5).map((canje, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between p-3 hover:bg-[var(--gray-50)] rounded-lg transition-colors"
                        >
                            <div className="flex-1">
                                <p className="font-medium text-[var(--black)]">{canje.pro_nom}</p>
                                <p className="text-sm text-[var(--gray-400)]">
                                    Ticket {canje.can_nro_ticket} • {formatDate(canje.can_fecha_canje)}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-[var(--gray-500)] font-mono">{canje.cod_publico}</p>
                            </div>
                        </div>
                    )))
            }
        </div>
    );

    const renderPromocionesContent = () => (
        <div className="space-y-3">
            {canjesPromociones.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Gift size={32} className="text-[var(--gray-300)] mb-2" />
                    <p className="text-[var(--gray-500)] font-medium">No hay canjes de promociones</p>
                    <p className="text-sm text-[var(--gray-400)]">Las promociones canjeadas aparecerán aquí</p>
                </div>
            ) :
                (
                    canjesPromociones.slice(0, 5).map((canje, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between p-3 hover:bg-[var(--gray-50)] rounded-lg transition-colors"
                        >
                            <div className="flex-1">
                                <p className="font-medium text-[var(--black)]">{canje.pro_nom}</p>
                                <p className="text-sm text-[var(--gray-400)]">
                                    Ticket {canje.can_prom_nro_ticket} • {formatDate(canje.can_prom_fecha_canje)}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-[var(--gray-500)] font-mono">{canje.cod_prom_publico}</p>
                            </div>
                        </div>
                    )))
            }
        </div>
    );

    const renderPuntosContent = () => (
        <div className="space-y-3">
            {canjesPuntos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Star size={32} className="text-[var(--gray-300)] mb-2" />
                    <p className="text-[var(--gray-500)] font-medium">No hay canjes de puntos</p>
                    <p className="text-sm text-[var(--gray-400)]">Los canjes de puntos aparecerán aquí</p>
                </div>
            ) : (
                    canjesPuntos.length > 0 &&
                        canjesPuntos.slice(0, 5).map((canje, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-3 hover:bg-[var(--gray-50)] rounded-lg transition-colors"
                            >
                                <div className="flex-1">
                                    <p className="font-medium text-[var(--black)]">
                                        Canje de Puntos
                                    </p>
                                    <p className="text-sm text-[var(--gray-400)]">
                                        {formatDate(canje.can_pun_fecha_canje)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-[var(--skyblue)]">
                                        {canje.puntos_otorgados.toLocaleString()} pts
                                    </p>
                                    <p className="text-xs text-[var(--gray-500)] font-mono">
                                        {canje.cod_pun_publico}
                                    </p>
                                </div>
                            </div>
                        )))
                }
        </div>
    );

    const renderContent = () => {
        switch (activeTab) {
            case 'clientes':
                return renderClientesContent();
            case 'promociones':
                return renderPromocionesContent();
            case 'puntos':
                return renderPuntosContent();
            default:
                return null;
        }
    };

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-[var(--gray-100)]">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-[var(--black)]">Canjes Recientes</h3>
                {/* <button
                    onClick={onViewAll}
                    className="text-[var(--violet)] hover:text-[var(--violet-200)] text-sm font-medium"
                >
                    Ver todos
                </button> */}
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 mb-4 bg-[var(--gray-50)] p-1 rounded-lg">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                            ? `${tab.bgColor} ${tab.color} ${tab.borderColor} border`
                            : 'text-[var(--gray-500)] hover:text-[var(--gray-700)]'
                            }`}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.id
                            ? 'bg-white/50'
                            : 'bg-[var(--gray-200)]'
                            }`}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="min-h-[200px]">
                {renderContent()}
            </div>
        </div>
    );
};