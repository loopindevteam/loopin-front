import toast from 'react-hot-toast';
import { GENERIC_ERROR_MESSAGE, toUserFacingMessage } from '@/types/api-error';

function dispatchToast(
    message: string,
    type: 'success' | 'error' | 'info' = 'info'
) {
    const safeMessage =
        type === 'error'
            ? toUserFacingMessage(message, GENERIC_ERROR_MESSAGE)
            : message;

    switch (type) {
        case 'success':
            return toast.success(safeMessage, {
                duration: 6000,
                position: 'top-right',
            });
        case 'error':
            return toast.error(safeMessage, {
                duration: 6000,
                position: 'top-right',
            });
        default:
            return toast(safeMessage, {
                duration: 6000,
                position: 'top-right',
                icon: 'ℹ️',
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
