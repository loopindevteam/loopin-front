"use client";

import React from 'react';
import { ShoppingBag, Gift } from 'lucide-react';
import { StatCard } from './StatCard';
import { StatCardLong } from './StatCardLong';
import { SimpleChart } from './SimpleChart';
import { RecentSales } from './RecentSales';
import { TopProducts } from './TopProducts';
import { useDashboard } from '@/hooks/useDashboard';
import { formatFullDate } from '@/utils/formatters';
import Button from './ui/buttons/Button';
import { StatCardsSkeleton } from './skeletons/Dashboard/StatCardsSkeleton';
import { SimpleChartsSkeleton } from './skeletons/Dashboard/SimpleChartSkeleton';
import { RecentSalesSkeleton } from './skeletons/Dashboard/RecentSalesSkeleton';
import { NotificationCenterSkeleton } from './skeletons/Dashboard/NotificationCenterSkeleton';
import { logger } from '@/utils/logger';
import { AnimatedPieChart } from './PieChart';

const Dashboard: React.FC = () => {
    const {
        dashboardData,
        comprasRecientes,
        canjesClientesRecientes,
        canjesPromocionesRecientes,
        canjesPuntosRecientes,
        topProductosCanjeados,
        estadisticas,
        loading,
        error,
        refresh,
    } = useDashboard({
        autoRefresh: true,
        refreshInterval: 30000 // 30 segundos
    });

    // Handlers para las acciones rápidas
    const handleNewSale = () => {
        logger.log('Abrir modal de nueva venta');
        // Aquí iría la lógica para abrir el modal de nueva venta
    };

    const handleConfirmCanjes = () => {
        logger.log('Ir a página de canjes');
        // Aquí iría la navegación a la página de canjes
    };

    const handleViewClients = () => {
        logger.log('Ir a página de clientes');
        // Aquí iría la navegación a la página de clientes
    };

    const handleGenerateReport = () => {
        logger.log('Generar reporte');
        // Aquí iría la lógica para generar reporte
    };

    const handleViewAllSales = () => {
        logger.log('Ver todas las ventas');
        // Aquí iría la navegación a la página de ventas
    };

    const handleViewAllNotifications = () => {
        logger.log('Ver todas las notificaciones');
        // Aquí iría la navegación a la página de notificaciones
    };

    const generateChartData = () => {
        // Crear array de los últimos 7 días
        const days = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            days.push(date);
        }

        // 🆕 NUEVO: Usar datos reales de cantidad_compras_u7dias en lugar de calcular manualmente
        const ventasPorDia = days.map(day => {
            const dayString = day.toISOString().split('T')[0]; // Formato YYYY-MM-DD

            // Buscar en los datos del endpoint si hay compras para este día
            const dataDelDia = dashboardData?.cantidad_compras_u7dias?.find(
                item => item.fecha === dayString
            );

            return dataDelDia ? dataDelDia.cantidad_compras : 0;
        });

        // Labels de los días
        const labels = days.map(day => {
            return day.toLocaleDateString('es-AR', { weekday: 'short' });
        });

        return {
            ventas: ventasPorDia,
            labels: labels
        };
    };

    const chartData = generateChartData();

    if (error) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <p className="text-[var(--rose)] font-medium mb-2">Error al cargar el dashboard</p>
                    <button
                        onClick={refresh}
                        className="bg-[var(--violet)] text-white px-4 py-2 rounded-lg hover:bg-[var(--violet-200)] transition-colors"
                    >
                        Reintentar
                    </button>
                </div>
            </div>
        );
    }

    const totalCanjes = topProductosCanjeados.reduce((sum, producto) => sum + producto.cantidad_canjes, 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[var(--violet)]">
                        Dashboard
                    </h1>
                    <p className="text-[var(--violet-200)] mt-1">
                        Resumen de hoy - {formatFullDate(new Date())}
                    </p>
                </div>
                {/* <div className="flex items-center space-x-3">
                    <Button onClick={refresh} disabled={loading} variant="primary">
                        {loading ? "Actualizando..." : "Actualizar"}
                    </Button>
                </div> */}
            </div>

            {/* Loading State */}
            {loading && (
                <>
                    <StatCardsSkeleton />
                    <SimpleChartsSkeleton />
                    <RecentSalesSkeleton />
                    <NotificationCenterSkeleton />
                </>
            )}

            {/* Stats Cards */}
            {!loading && dashboardData && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Compras Card */}
                    <StatCard
                        title="Compras Últimas 24h"
                        value={estadisticas.comprasUltimas24h}
                        icon={<ShoppingBag size={24} />}
                        color="bg-[var(--violet)]"
                        subtitle="compras recientes"
                        animated={true}
                    />

                    {/* Canjes Card - Horizontal con 3 divisiones */}
                    <StatCardLong
                        title="Canjes Últimas 24h"
                        subtitle="distribución por tipo"
                        icon={<Gift size={24} />}
                        iconColor="bg-[var(--violet)]"
                        animated={true}
                        items={[
                            {
                                label: "Clientes",
                                value: Number(dashboardData.cantidad_canjes_clientes_u24hs.cantidad_canjes),
                                colorClass: "bg-[var(--violet)]",
                                bgClass: "bg-[var(--violet-0)]",
                                borderClass: "border border-[var(--violet-50)]",
                                textClass: "text-[var(--violet)]",
                            },
                            {
                                label: "Promociones",
                                value: Number(dashboardData.cantidad_canjes_promociones_u24hs.cantidad_canjes),
                                colorClass: "bg-[var(--rose)]",
                                bgClass: "bg-[var(--rose-50)]/20",
                                borderClass: "border border-[var(--rose-50)]",
                                textClass: "text-[var(--rose)]",
                            },
                            {
                                label: "Puntos",
                                value: Number(dashboardData.cantidad_canjes_puntos_u24hs.cantidad_canjes),
                                colorClass: "bg-[var(--skyblue)]",
                                bgClass: "bg-[var(--skyblue)]/10",
                                borderClass: "border border-[var(--skyblue)]/30",
                                textClass: "text-[var(--skyblue)]",
                            },
                        ]}
                    />
                </div>
            )}

            {/* Charts and Tables - Grid Unificado */}
            {!loading && (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* SimpleChart - Ocupa 3 columnas */}
                    <div className="lg:col-span-3">
                        <SimpleChart
                            title="Ventas de la Última Semana"
                            data={chartData.ventas}
                            labels={chartData.labels}
                            color="bg-[var(--violet)]"
                        />
                    </div>

                    {/* AnimatedPieChart - Ocupa 1 columna y 2 filas */}
                    {topProductosCanjeados.length > 0 && (
                        <div className="lg:col-span-1 lg:row-span-2 h-full">
                            <AnimatedPieChart
                                title="Productos Canjeados"
                                subtitle="Top 5 más populares"
                                animated={true}
                                data={topProductosCanjeados.map((producto, index) => ({
                                    label: producto.pro_nom,
                                    value: (producto.cantidad_canjes / totalCanjes) * 100,
                                    color:
                                        index === 0
                                            ? "var(--violet)"
                                            : index === 1
                                                ? "var(--rose)"
                                                : index === 2
                                                    ? "var(--skyblue)"
                                                    : "#6b7280",
                                    bgColor:
                                        index === 0
                                            ? "var(--violet-0)"
                                            : index === 1
                                                ? "var(--rose-50)"
                                                : index === 2
                                                    ? "var(--skyblue)/10"
                                                    : "#f3f4f6",
                                }))}
                                total={totalCanjes}
                            />
                        </div>
                    )}

                    {/* RecentSales - Ocupa 2 columnas */}
                    <div className="lg:col-span-3">
                        <RecentSales
                            canjesClientes={canjesClientesRecientes}
                            canjesPromociones={canjesPromocionesRecientes}
                            canjesPuntos={canjesPuntosRecientes}
                            onViewAll={handleViewAllSales}
                        />
                    </div>

                    {/* TopProducts - Ocupa 1 columna */}
                    {/* <div className="lg:col-span-1 h-full">
                        <TopProducts
                            products={topProductosCanjeados.map((producto) => ({
                                id: producto.pro_id.toString(),
                                nombre: producto.pro_nom,
                                cantidad: producto.cantidad_canjes,
                                monto: 0,
                                categoria: producto.cat_tip_nom,
                            }))}
                        />
                    </div> */}
                </div>
            )}
        </div>
    );
};

export default Dashboard;