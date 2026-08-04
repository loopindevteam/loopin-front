"use client";
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import Button from '../../components/ui/buttons/Button';
import Input from '../../components/ui/inputs/Input';
import { ProductoCard } from '@/components/features/products/ProductoCard';
import { Search, Package, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Loader2, Check } from 'lucide-react';
import { Product as Producto } from '@/types/product';

export interface CuponModalStep2ProductosProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    onNext: (producto: Producto) => void;
    productos: Producto[];
    isLoading?: boolean;
    /** Badge del paso (flujo promoción: PASO 3) */
    stepBadge?: string;
    /** Texto bajo el título principal */
    stepSubtitle?: string;
    /** Mensaje cuando no hay productos (lista filtrada vacía) */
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
    emptyListHint
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const openSession = useOpenSession(isOpen);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [isClosing] = useAdjustOnOpen(isOpen);

    /**
     * Congela la lista mientras el modal anima el cierre.
     * Al cerrar, el padre limpia el filtro y si no frezamos, se ve un flash de todos los productos.
     */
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

    /** Desktop (lg+): 5×2; pantallas chicas: 2×5; sin scroll interno en la grilla */
    const PRODUCTOS_PER_PAGE = 10;

    const filteredProductos = useMemo(() => {
        if (!searchTerm.trim()) return productosToShow;
        const search = searchTerm.toLowerCase().trim();
        return productosToShow.filter((producto) =>
            producto.pro_nom.toLowerCase().includes(search)
        );
    }, [productosToShow, searchTerm]);

    const totalPages = Math.ceil(filteredProductos.length / PRODUCTOS_PER_PAGE);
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

    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose,
        closeOnEscape: !isLoading,
    });

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center overflow-y-auto p-3 sm:p-4 transition-opacity duration-300 ease-out ${isMounted && !effectiveIsClosing ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={onClose}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Seleccioná un producto"
                tabIndex={-1}
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-[var(--lp-radius-lg)] p-6 sm:p-8 w-[95%] max-w-6xl h-[93dvh] max-h-[93dvh] flex flex-col min-h-0 overflow-hidden shadow-xl transition-all duration-300 my-auto ${isMounted && !effectiveIsClosing ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-8'}`}
            >
                {/* Header */}
                <div
                    className={`shrink-0 flex items-center justify-between mb-4 transition-all duration-500 delay-100 ${isMounted && !effectiveIsClosing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="shrink-0 bg-[var(--violet-200)] text-[var(--violet-600)] p-2 rounded-lg">
                            <Package size={24} />
                        </div>
                        <div className="min-w-0">
                            <span className="bg-[var(--violet-200)] text-[var(--violet-600)] px-3 py-1 rounded-lg font-bold text-sm">
                                {stepBadge}
                            </span>
                            <h2 className="text-2xl font-bold mt-1">Seleccioná un producto</h2>
                            {subtitleToShow && (
                                <p className="text-sm text-[var(--violet-200)] mt-1 font-normal">
                                    {subtitleToShow}
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        className="shrink-0 text-[var(--white)] hover:scale-110 transition-transform active:scale-90 p-2"
                        onClick={onClose}
                        aria-label="Cerrar"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                {/* Buscador */}
                <div
                    className={`shrink-0 mb-4 sm:mb-6 transition-all duration-500 delay-200 ${isMounted && !effectiveIsClosing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
                >
                    <Input
                        placeholder="Buscar productos por nombre..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        icon={<Search size={16} />}
                        className="w-full"
                    />
                </div>

                {/* Contenido */}
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                    {isLoading ? (
                        <div className="flex flex-1 min-h-[12rem] items-center justify-center py-16">
                            <Loader2 className="w-8 h-8 animate-spin text-[var(--violet-100)]" />
                            <span className="ml-2 text-[var(--violet-100)]">Cargando productos...</span>
                        </div>
                    ) : filteredProductos.length === 0 ? (
                        <div className="flex flex-1 min-h-[12rem] flex-col items-center justify-center text-center py-16">
                            <Package size={48} className="mx-auto text-[var(--violet-300)] mb-4" />
                            <h3 className="text-lg font-semibold text-[var(--violet-100)] mb-2">
                                {searchTerm ? 'No se encontraron productos' : 'No hay productos disponibles'}
                            </h3>
                            <p className="text-[var(--violet-300)] text-sm">
                                {searchTerm
                                    ? 'Intenta con otro término de búsqueda'
                                    : emptyHintToShow || 'Agrega productos para poder crear cupones'}
                            </p>
                        </div>
                    ) : (
                        <>
                            <div
                                className={`flex-1 min-h-0 overflow-hidden transition-all duration-500 delay-300 ${isMounted && !effectiveIsClosing ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                            >
                                <div
                                    className="grid h-full min-h-0 w-full gap-2 sm:gap-3 md:gap-4 grid-cols-2
                                        grid-rows-[repeat(5,minmax(0,1fr))]
                                        lg:grid-cols-5 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)]
                                        p-1"
                                >
                                    {currentProductos.map((producto) => (
                                        <div key={producto.pro_id} className="min-h-0 min-w-0 h-full p-0.5">
                                            <ProductoCard
                                                className="h-full min-h-0"
                                                producto={producto}
                                                onSelect={handleSelectProducto}
                                                isSelected={selectedProducto?.pro_id === producto.pro_id}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {totalPages > 1 && (
                                <div
                                    className={`shrink-0 flex justify-center pt-3 mt-1 transition-all duration-500 delay-400 ${isMounted && !effectiveIsClosing ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                                >
                                    <nav
                                        aria-label="Recorrer listado de productos"
                                        className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-black/20 px-2 py-1.5 shadow-inner backdrop-blur-sm sm:gap-3 sm:px-3 sm:py-2"
                                    >
                                        <button
                                            type="button"
                                            onClick={handlePrevPage}
                                            disabled={currentPage === 1}
                                            aria-label="Ver productos anteriores"
                                            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:pointer-events-none disabled:opacity-35"
                                        >
                                            <ChevronLeft className="size-5" strokeWidth={2} aria-hidden />
                                        </button>
                                        <p className="min-w-0 max-w-[min(100%,18rem)] px-1 text-center text-xs leading-snug text-white/85 sm:max-w-none sm:text-sm">
                                            <span className="font-semibold tabular-nums text-white">
                                                {rangeStart}–{rangeEnd}
                                            </span>
                                            <span className="text-white/70">
                                                {' '}
                                                de {filteredProductos.length} productos
                                            </span>
                                            <span className="hidden sm:inline text-white/45"> · </span>
                                            <br className="sm:hidden" aria-hidden />
                                            <span className="text-[11px] font-normal text-white/55 sm:text-sm sm:text-white/60">
                                                listado {currentPage}/{totalPages}
                                            </span>
                                        </p>
                                        <button
                                            type="button"
                                            onClick={handleNextPage}
                                            disabled={currentPage === totalPages}
                                            aria-label="Ver más productos"
                                            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:pointer-events-none disabled:opacity-35"
                                        >
                                            <ChevronRight className="size-5" strokeWidth={2} aria-hidden />
                                        </button>
                                    </nav>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer: altura reservada para no cortar el layout al seleccionar */}
                <div
                    className={`shrink-0 flex flex-wrap items-center justify-between gap-3 pt-4 sm:pt-6 mt-2 min-h-[4.25rem] border-t border-[var(--violet-200)] transition-all duration-500 delay-500 ${isMounted && !effectiveIsClosing ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                >
                    <Button variant="modalQuiet" onClick={onBack} className="flex items-center shrink-0">
                        <ArrowLeft size={16} className="mr-2" /> Volver
                    </Button>

                    <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
                        <div
                            className={`min-w-0 max-w-[40vw] sm:max-w-[14rem] truncate rounded-lg px-3 py-2 text-sm transition-opacity ${
                                selectedProducto
                                    ? 'bg-[var(--violet-700)] text-[var(--violet-100)] opacity-100'
                                    : 'opacity-0'
                            }`}
                            title={selectedProducto?.pro_nom}
                            aria-live="polite"
                        >
                            {selectedProducto ? (
                                <>
                                    <Check className="inline size-4 shrink-0" aria-hidden />{' '}
                                    <strong className="font-semibold">{selectedProducto.pro_nom}</strong>
                                </>
                            ) : (
                                '\u00a0'
                            )}
                        </div>
                        <Button
                            onClick={handleContinuar}
                            disabled={!selectedProducto}
                            className="flex shrink-0 items-center"
                            variant="light"
                        >
                            Continuar
                            <ArrowRight size={16} className="ml-2" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
