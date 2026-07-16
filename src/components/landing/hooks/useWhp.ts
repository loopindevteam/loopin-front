import { useState, useCallback } from 'react';
import {
  LOOPIN_SUPPORT_WHATSAPP_DEFAULT_MESSAGE,
  LOOPIN_SUPPORT_WHATSAPP_E164,
  buildWhatsAppUrl,
} from '@loopin/app-constants';

interface WhpProps {
    message?: string;
    number?: string;
}

interface UseWhpReturn {
    sendMessage: () => void;
    isLoading: boolean;
    error: string | null;
    success: boolean;
}

const useWhp = (props: WhpProps = {}): UseWhpReturn => {
    const {
        message = LOOPIN_SUPPORT_WHATSAPP_DEFAULT_MESSAGE,
        number = LOOPIN_SUPPORT_WHATSAPP_E164,
    } = props;
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const sendMessage = useCallback(() => {
        try {
            setIsLoading(true);
            setError(null);
            setSuccess(false);

            const cleanNumber = number.replace(/\D/g, '');
            const text = (message || LOOPIN_SUPPORT_WHATSAPP_DEFAULT_MESSAGE).trim();
            if (!text) throw new Error('El mensaje no puede estar vacío');
            if (!cleanNumber || cleanNumber.length < 10) throw new Error('Número de teléfono inválido');

            const whatsappURL = buildWhatsAppUrl(text, cleanNumber);

            window.open(whatsappURL, '_blank', 'noopener,noreferrer');
            
            setSuccess(true);
            
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Error al enviar mensaje';
            setError(errorMessage);
            console.error('Error en useWhp:', err);
        } finally {
            setIsLoading(false);
        }
    }, [message, number]);

    return {
        sendMessage,
        isLoading,
        error,
        success
    };
};

export default useWhp;
