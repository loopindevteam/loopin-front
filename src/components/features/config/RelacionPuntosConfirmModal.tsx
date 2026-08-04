'use client';

import Modal from '@/components/landing/Modal';
import Button from '@/components/ui/buttons/Button';
import { RELACION_PUNTOS_MODAL } from '@/lib/business/commerce';

interface RelacionPuntosConfirmModalProps {
    open: boolean;
    onClose: () => void;
    onConfirmMass: () => void;
    onConfirmPartial: () => void;
    isSaving?: boolean;
}

export default function RelacionPuntosConfirmModal({
    open,
    onClose,
    onConfirmMass,
    onConfirmPartial,
    isSaving = false,
}: RelacionPuntosConfirmModalProps) {
    return (
        <Modal isOpen={open} closeModal={onClose} variant="custom" title={RELACION_PUNTOS_MODAL.title}>
            <p className="text-sm text-gray-600 mb-6">{RELACION_PUNTOS_MODAL.body}</p>
            <div className="flex flex-col sm:flex-row gap-3">
                <Button
                    type="button"
                    onClick={onConfirmMass}
                    disabled={isSaving}
                    className="flex-1"
                >
                    {RELACION_PUNTOS_MODAL.confirmMass}
                </Button>
                <Button
                    type="button"
                    variant="secondary"
                    onClick={onConfirmPartial}
                    disabled={isSaving}
                    className="flex-1"
                >
                    {RELACION_PUNTOS_MODAL.confirmPartial}
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    onClick={onClose}
                    disabled={isSaving}
                >
                    {RELACION_PUNTOS_MODAL.cancel}
                </Button>
            </div>
        </Modal>
    );
}
