import { useState, useCallback } from 'react';

interface WhpProps {
    message: string;
    number?: string;
}

interface UseWhpReturn {
    sendMessage: () => void;
    isLoading: boolean;
    error: string | null;
    success: boolean;
}

const useWhp = ({ message, number = "5493512100595" }: WhpProps): UseWhpReturn => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const sendMessage = useCallback(() => {
        try {
            setIsLoading(true);
            setError(null);
            setSuccess(false);

            // Limpiar y formatear el número
            const cleanNumber = number.replace(/\D/g, ''); // Remover todo lo que no sea dígito
            
            // Validar que el mensaje no esté vacío
            if (!message.trim()) {
                throw new Error('El mensaje no puede estar vacío');
            }

            // Validar que el número tenga el formato correcto
            if (!cleanNumber || cleanNumber.length < 10) {
                throw new Error('Número de teléfono inválido');
            }

            // Codificar el mensaje para URL
            const encodedMessage = encodeURIComponent(message.trim());
            
            // Construir la URL de WhatsApp
            const whatsappURL = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
            
            // Abrir WhatsApp en una nueva ventana/pestaña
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