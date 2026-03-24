import { useState, useCallback } from 'react';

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

const WHATSAPP_PHONE = "5493512100595";
const WHATSAPP_DEFAULT_MESSAGE = "Quiero sumar Loopin App a mi comercio";

const useWhp = (props: WhpProps = {}): UseWhpReturn => {
    const { message = WHATSAPP_DEFAULT_MESSAGE, number = WHATSAPP_PHONE } = props;
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const sendMessage = useCallback(() => {
        try {
            setIsLoading(true);
            setError(null);
            setSuccess(false);

            const cleanNumber = number.replace(/\D/g, '');
            const text = (message || WHATSAPP_DEFAULT_MESSAGE).trim();
            if (!text) throw new Error('El mensaje no puede estar vacío');
            if (!cleanNumber || cleanNumber.length < 10) throw new Error('Número de teléfono inválido');

            const encodedMessage = encodeURIComponent(text);
            const whatsappURL = `https://api.whatsapp.com/send/?phone=${cleanNumber}&text=${encodedMessage}&type=phone_number&app_absent=0`;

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