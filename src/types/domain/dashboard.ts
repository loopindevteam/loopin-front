// interfaces/dashboard.ts

export interface SaleData {
    id: string;
    cliente: string;
    monto: number;
    puntosOtorgados: number;
    fecha: Date;
    productos: string[];
    metodoPago: 'efectivo' | 'tarjeta' | 'digital';
}

export interface DashboardStats {
    ventasHoy: number;
    montoTotal: number;
    clientesAtendidos: number;
    puntosOtorgados: number;
    canjesPendientes: number;
    promedioVenta: number;
    crecimientoVentas: number; // porcentaje
    crecimientoClientes: number; // porcentaje
}

export interface ChartData {
    labels: string[];
    datasets: {
        label: string;
        data: number[];
        backgroundColor?: string | string[];
        borderColor?: string;
        fill?: boolean;
    }[];
}

export interface ProductoVendido {
    id: string;
    nombre: string;
    cantidad: number;
    monto: number;
    categoria: string;
}

export interface NotificationItem {
    id: string;
    tipo: 'canje' | 'venta' | 'sistema' | 'cliente';
    titulo: string;
    mensaje: string;
    fecha: Date;
    leida: boolean;
    prioridad: 'alta' | 'media' | 'baja';
}

export interface QuickAction {
    id: string;
    titulo: string;
    descripcion: string;
    icon: React.ReactNode;
    color: string;
    action: () => void;
}

// Interfaces para la respuesta del dashboard
export interface CompraReciente {
    com_nro_ticket: string;
    com_monto: string; // 🔄 Cambió a string
    com_fecha_compra: string;
    com_puntos_otorgados: number;
}

export interface CanjeClienteReciente {
    can_fecha_canje: string;
    can_nro_ticket: string;
    cod_publico: string;
    pro_nom: string;
}

export interface CanjePromocionReciente {
    can_prom_fecha_canje: string;
    can_prom_nro_ticket: string;
    cod_prom_publico: string;
    /** Snapshot promocional al canjear; preferir sobre pro_nom legacy. */
    cod_prom_nom?: string;
    /** @deprecated Prefer `cod_prom_nom`. */
    pro_nom?: string;
}

export interface CanjePuntosReciente {
    can_pun_fecha_canje: string;
    cod_pun_publico: string;
    puntos_otorgados: number;
}

export interface TopProductoCanjeado {
    pro_id: number;
    pro_nom: string;
    cat_tip_nom: string;
    cantidad_canjes: number;
}

// 🆕 Nuevas interfaces para los objetos anidados
export interface CantidadCompras24h {
    cantidad_compras: number;
}

export interface CantidadCompras7dias {
    fecha: string;
    cantidad_compras: number;
}

export interface CantidadCanjesClientes24h {
    cantidad_canjes: number;
}

export interface CantidadCanjesPromociones24h {
    cantidad_canjes: number;
}

export interface CantidadCanjesPuntos24h {
    cantidad_canjes: number;
}

export interface PorcentajeCompras {
    porcentaje_compra: string;
}

export interface PorcentajeCanjes {
    porcentaje_canje: string;
}

// 🔄 Interface principal actualizada
export interface DashboardData {
    compras_recientes: CompraReciente[];
    cantidad_compras_u24hs: CantidadCompras24h; // 🔄 Ahora es un objeto
    cantidad_compras_u7dias: CantidadCompras7dias[]; // 🔄 Ahora es un array
    canjes_clientes_recientes: CanjeClienteReciente[];
    canjes_promociones_recientes: CanjePromocionReciente[];
    canjes_puntos_recientes: CanjePuntosReciente[];
    cantidad_canjes_clientes_u24hs: CantidadCanjesClientes24h; // 🔄 Ahora es un objeto
    cantidad_canjes_promociones_u24hs: CantidadCanjesPromociones24h; // 🔄 Ahora es un objeto
    cantidad_canjes_puntos_u24hs: CantidadCanjesPuntos24h; // 🔄 Ahora es un objeto
    top_5_productos_canjeados: TopProductoCanjeado[];
    porcentaje_compras: PorcentajeCompras; // 🔄 Ahora es un objeto
    porcentaje_canjes: PorcentajeCanjes; // 🔄 Ahora es un objeto
}
