import toast from 'react-hot-toast';
import { toUserFacingMessage } from '@/types/api-error';

function dispatchToast(
    message: string,
    type: 'success' | 'error' | 'info' = 'info'
) {
    const safeMessage =
        type === 'error'
            ? toUserFacingMessage(message, 'Ocurrió un error. Intentá nuevamente.')
            : message;

    switch (type) {
        case 'success':
            return toast.success(safeMessage, {
                duration: 6000,
                position: 'top-right',
                style: {
                    background: '#10B981',
                    color: '#fff',
                    fontWeight: '500',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                },
                iconTheme: {
                    primary: '#fff',
                    secondary: '#10B981',
                },
            });
        case 'error':
            return toast.error(safeMessage, {
                duration: 6000,
                position: 'top-right',
                style: {
                    background: '#EF4444',
                    color: '#fff',
                    fontWeight: '500',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                },
                iconTheme: {
                    primary: '#fff',
                    secondary: '#EF4444',
                },
            });
        default:
            return toast(safeMessage, {
                duration: 6000,
                position: 'top-right',
                icon: 'ℹ️',
                style: {
                    background: '#3B82F6',
                    color: '#fff',
                    fontWeight: '500',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                },
            });
    }
}

function showToast(
    message: string,
    type: 'success' | 'error' | 'info' = 'info',
    delay: number = 0
) {
    const run = () => dispatchToast(message, type);

    if (delay > 0) {
        setTimeout(run, delay);
    } else {
        run();
    }
}

export const useToast = () => ({ showToast });
