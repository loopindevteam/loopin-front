'use client';

import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/buttons/Button';
import { errorMessageOf } from '@/lib/ui/notifyError';

export const QUERY_ERROR_FALLBACK =
    'Tuvimos un problema al traer los datos. Intentá de nuevo en unos minutos.';

export interface QueryErrorStateProps {
    /** Qué no se pudo cargar, por ejemplo "No pudimos cargar los cupones". */
    title: string;
    /** El error de la query (o su mensaje). El motivo sale de acá. */
    error: unknown;
    /** Mensaje si el error no trae uno legible. */
    fallback?: string;
    /** Sin `onRetry` no se muestra el botón. */
    onRetry?: () => void;
    isRetrying?: boolean;
    retryLabel?: string;
    className?: string;
}

/**
 * Estado de error de una lista o pantalla que no pudo cargar: Alert danger
 * con qué falló, el motivo y "Reintentar".
 */
export default function QueryErrorState({
    title,
    error,
    fallback = QUERY_ERROR_FALLBACK,
    onRetry,
    isRetrying = false,
    retryLabel = 'Reintentar',
    className,
}: QueryErrorStateProps) {
    return (
        <Alert
            variant="danger"
            title={title}
            className={className}
            action={
                onRetry ? (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onRetry}
                        disabled={isRetrying}
                        loading={isRetrying}
                        loadingLabel="Reintentando..."
                    >
                        {retryLabel}
                    </Button>
                ) : undefined
            }
        >
            {errorMessageOf(error, fallback)}
        </Alert>
    );
}
