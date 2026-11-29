import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { ConfirmDialog } from '../ConfirmDialog';

jest.mock('react-hot-toast', () => ({
    __esModule: true,
    default: { success: jest.fn(), error: jest.fn() },
}));

function renderRejecting(props: { suppressErrorToast?: boolean } = {}) {
    const onConfirm = jest.fn().mockRejectedValue(new Error('No se puede'));
    render(
        <ConfirmDialog
            isOpen
            onClose={jest.fn()}
            onConfirm={onConfirm}
            confirmText="Sí, cancelar"
            {...props}
        />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Sí, cancelar' }));
    return onConfirm;
}

describe('ConfirmDialog', () => {
    it('shows its own error toast when the confirmation fails', async () => {
        const onConfirm = renderRejecting();

        // Muestra el mensaje del error tal cual, sin el prefijo "Error: ".
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith('No se puede'));
        expect(onConfirm).toHaveBeenCalledTimes(1);
    });

    it('leaves the error toast to the caller with suppressErrorToast', async () => {
        const onConfirm = renderRejecting({ suppressErrorToast: true });

        await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
        // Vuelve a habilitar el botón para reintentar, sin toast propio.
        await waitFor(() => expect(screen.getByRole('button', { name: 'Sí, cancelar' })).toBeEnabled());
        expect(toast.error).not.toHaveBeenCalled();
    });
});
