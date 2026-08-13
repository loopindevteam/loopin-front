/** Reservar altura del inbox desde el primer paint (evita CLS con la tabla). */
export function PublicationInboxSkeleton() {
    return (
        <div
            className="rounded-lg border border-gray-200 bg-white p-4 animate-pulse min-h-24"
            aria-busy="true"
            aria-label="Cargando solicitudes de publicación"
        />
    );
}
