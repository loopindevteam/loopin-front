import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

/** Si la página sigue montada pasado este tiempo, se libera el botón. */
export const ENTERING_FALLBACK_MS = 15_000;

/**
 * Feedback entre el login exitoso y la llegada al destino: el toast queda en
 * "Entrando…" y el botón ocupado hasta que la página de login se desmonta.
 */
export function useLoginEnteringFeedback(successMessage = "Sesión iniciada") {
    const [isEntering, setIsEntering] = useState(false);
    const toastIdRef = useRef<string | null>(null);

    const startEntering = useCallback((toastId?: string) => {
        // Sin Infinity, el duration global del Toaster (4 s) lo cierra antes de
        // llegar al destino; lo cierran el desmontaje o el fallback.
        toastIdRef.current = toast.loading("Entrando…", {
            ...(toastId ? { id: toastId } : {}),
            duration: Infinity,
        });
        setIsEntering(true);
    }, []);

    useEffect(() => {
        if (!isEntering) return;
        const fallback = setTimeout(() => {
            if (toastIdRef.current) toast.dismiss(toastIdRef.current);
            toastIdRef.current = null;
            setIsEntering(false);
        }, ENTERING_FALLBACK_MS);
        return () => clearTimeout(fallback);
    }, [isEntering]);

    // Al desmontar (llegó el destino), el toast pasa a éxito. `duration:
    // undefined` vuelve al default del Toaster: react-hot-toast mezcla las
    // opciones con las del toast anterior y heredaría el Infinity.
    useEffect(() => () => {
        if (toastIdRef.current) {
            toast.success(successMessage, { id: toastIdRef.current, duration: undefined });
            toastIdRef.current = null;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- el mensaje es fijo por instancia; solo importa el desmontaje
    }, []);

    return { isEntering, startEntering };
}
