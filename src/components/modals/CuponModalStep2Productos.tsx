"use client";
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import { ProductoCard } from '@/components/features/products/ProductoCard';
import {
    Search,
    Package,
    ArrowLeft,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Loader2,
    Check,
} from 'lucide-react';
import { Product as Producto } from '@/types/product';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

export interface CuponModalStep2ProductosProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    onNext: (producto: Producto) => void;
    productos: Producto[];
    isLoading?: boolean;
    stepBadge?: string;
    stepSubtitle?: string;
    emptyListHint?: string;
}

export const CuponModalStep2Productos: React.FC<CuponModalStep2ProductosProps> = ({
    isOpen,
    onClose,
    onBack,
    onNext,
    productos,
    isLoading = false,
    stepBadge = 'PASO 2',
    stepSubtitle,
    emptyListHint,
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const openSession = useOpenSession(isOpen);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [isClosing] = useAdjustOnOpen(isOpen);

    const productosSnapshotRef = useRef(productos);
    const subtitleSnapshotRef = useRef(stepSubtitle);
    const emptyHintSnapshotRef = useRef(emptyListHint);
    if (isOpen) {
        productosSnapshotRef.current = productos;
        subtitleSnapshotRef.current = stepSubtitle;
        emptyHintSnapshotRef.current = emptyListHint;
    }
    const productosToShow = productosSnapshotRef.current;
    const subtitleToShow = subtitleSnapshotRef.current;
    const emptyHintToShow = emptyHintSnapshotRef.current;

    const prevOpenSessionRef = useRef(openSession);
    if (openSession !== prevOpenSessionRef.current) {
        prevOpenSessionRef.current = openSession;
        setSearchTerm('');
        setSelectedProducto(null);
        setCurrentPage(1);
    }

    const prevSearchTermRef = useRef(searchTerm);
    if (searchTerm !== prevSearchTermRef.current) {
        prevSearchTermRef.current = searchTerm;
        setCurrentPage(1);
    }

    const PRODUCTOS_PER_PAGE = 8;

    const filteredProductos = useMemo(() => {
        if (!searchTerm.trim()) return productosToShow;
        const search = searchTerm.toLowerCase().trim();
        return productosToShow.filter((producto) =>
            producto.pro_nom.toLowerCase().includes(search)
        );
    }, [productosToShow, searchTerm]);

    const totalPages = Math.ceil(filteredProductos.length / PRODUCTOS_PER_PAGE) || 1;
    const startIndex = (currentPage - 1) * PRODUCTOS_PER_PAGE;
    const currentProductos = filteredProductos.slice(startIndex, startIndex + PRODUCTOS_PER_PAGE);
    const rangeStart = filteredProductos.length === 0 ? 0 : startIndex + 1;
    const rangeEnd = Math.min(startIndex + PRODUCTOS_PER_PAGE, filteredProductos.length);

    const handleSelectProducto = useCallback(
        (producto: Producto) => setSelectedProducto(producto),
        []
    );
    const handleContinuar = () => selectedProducto && onNext(selectedProducto);
    const handlePrevPage = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNextPage = () => setCurrentPage((prev) => Math.min(totalPages, prev + 1));

    const effectiveIsClosing = isClosing || hookIsClosing;

    if (!isOpen && !isMounted) return null;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={effectiveIsClosing}
            onClose={onClose}
            label="Seleccioná un producto"
            closeOnEscape={!isLoading}
            zClass="z-[9999]"
        >
            <FlowModalHeader
                step={stepBadge}
                title="Seleccioná un producto"
                subtitle={subtitleToShow}
                icon={<Package className="size-4" strokeWidth={2} aria-hidden />}
                accent="brand"
                onClose={onClose}
            />

            <div className="shrink-0 border-b border-[var(--lp-color-border)] px-4 py-3 sm:px-5">
                <div
                    className={cn(
                        'flex h-9 w-full items-center gap-2 border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-2.5',
                        'focus-within:border-[var(--lp-color-action-primary)] focus-within:ring-2 focus-within:ring-[var(--lp-color-action-primary)]/20',
                        PANEL_CONTROL_RADIUS
                    )}
                >
                    <Search
                        size={16}
                        className="shrink-0 text-[var(--lp-color-text-secondary)]"
                        aria-hidden
                    />
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Buscar productos por nombre..."
                        aria-label="Buscar productos"
                        className="min-w-0 flex-1 border-none bg-transparent text-sm text-[var(--lp-color-text)] outline-none placeholder:text-[var(--lp-color-text-secondary)] placeholder:opacity-45"
                    />
                </div>
            </div>

            <FlowModalBody className="flex flex-col gap-3 !py-3">
                {isLoading ? (
                    <div className="flex flex-1 items-center justify-center gap-2 py-12 text-[var(--lp-color-text-secondary)]">
                        <Loader2 className="size-5 animate-spin" />
                        <span className="text-sm">Cargando productos...</span>
                    </div>
                ) : filteredProductos.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-12 text-center">
                        <Package className="size-10 text-[var(--lp-color-icon-muted)]" aria-hidden />
                        <h3 className="text-sm font-semibold text-[var(--lp-color-text)]">
                            {searchTerm ? 'No se encontraron productos' : 'No hay productos disponibles'}
                        </h3>
                        <p className="max-w-sm text-xs text-[var(--lp-color-text-secondary)]">
                            {searchTerm
                                ? 'Intenta con otro término de búsqueda'
                                : emptyHintToShow || 'Agrega productos para poder crear cupones'}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid min-h-0 flex-1 grid-cols-2 items-start content-start gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                            {currentProductos.map((producto) => (
                                <div key={producto.pro_id} className="min-w-0">
                                    <ProductoCard
                                        className="min-h-[7.5rem]"
                                        producto={producto}
                                        onSelect={handleSelectProducto}
                                        isSelected={selectedProducto?.pro_id === producto.pro_id}
                                    />
                                </div>
                            ))}
                        </div>

                        {totalPages > 1 ? (
                            <nav
                                aria-label="Recorrer listado de productos"
                                className="flex shrink-0 items-center justify-center gap-2"
                            >
                                <button
                                    type="button"
                                    onClick={handlePrevPage}
                                    disabled={currentPage === 1}
                                    aria-label="Ver productos anteriores"
                                    className={cn(panelToolbarBtnClass('quiet'), 'w-9 gap-0 px-0')}
                                >
                                    <ChevronLeft className="size-4" aria-hidden />
                                </button>
                                <p className="text-xs text-[var(--lp-color-text-secondary)]">
                                    <span className="font-semibold tabular-nums text-[var(--lp-color-text)]">
                                        {rangeStart}–{rangeEnd}
                                    </span>
                                    {' '}
                                    de {filteredProductos.length}
                                </p>
                                <button
                                    type="button"
                                    onClick={handleNextPage}
                                    disabled={currentPage === totalPages}
                                    aria-label="Ver más productos"
                                    className={cn(panelToolbarBtnClass('quiet'), 'w-9 gap-0 px-0')}
                                >
                                    <ChevronRight className="size-4" aria-hidden />
                                </button>
                            </nav>
                        ) : null}
                    </>
                )}
            </FlowModalBody>

            <FlowModalFooter>
                <button
                    type="button"
                    onClick={onBack}
                    className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                >
                    <ArrowLeft className="size-4" aria-hidden />
                    Volver
                </button>

                <div className="flex min-w-0 items-center gap-2">
                    {selectedProducto ? (
                        <span
                            className="hidden max-w-[10rem] truncate text-xs text-[var(--lp-color-text-secondary)] sm:inline"
                            title={selectedProducto.pro_nom}
                        >
                            <Check className="mr-1 inline size-3.5" aria-hidden />
                            {selectedProducto.pro_nom}
                        </span>
                    ) : null}
                    <button
                        type="button"
                        onClick={handleContinuar}
                        disabled={!selectedProducto}
                        className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                    >
                        Continuar
                        <ArrowRight className="size-4" aria-hidden />
                    </button>
                </div>
            </FlowModalFooter>
        </FlowModalShell>
    );
};
