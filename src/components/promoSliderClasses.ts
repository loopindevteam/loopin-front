/**
 * Carrusel de promociones: ~1 card completa + mitad de la siguiente.
 * gap-3 = 0.75rem entre ítems; tope 15rem para que no se agranden en pantallas anchas.
 */
export const promoSliderTrackClass =
    "flex flex-row flex-nowrap items-start gap-3 overflow-x-auto overflow-y-hidden pb-1.5 pt-1.5 [-webkit-overflow-scrolling:touch] scrollbar-hide snap-x snap-mandatory touch-pan-x";

export const promoSlideClass =
    "shrink-0 snap-start w-[min(15rem,calc((100%-0.75rem)/1.5))]";
