"use client";

import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import { useModalStore } from "@/stores/useModalStore";
import ModalShell from "./ModalShell";

interface ModalConfirmationProps {
    children: (handleClose: () => void) => React.ReactNode;
}

export default function ModalConfirmation({ children }: ModalConfirmationProps) {
    
    const modalType = useModalStore((state) => state.modalType);
    const closeModal = useModalStore((state) => state.closeModal);

    // Solo `addRest` es responsabilidad de este modal. Un check amplio como
    // `modalType !== null` hace que este shell (y su scrim propio) se abra
    // vacío encima de otros modales (cumpleaños, cupón, etc.).
    const isOpen = modalType === "addRest";

    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, closeModal);

    if (!isOpen && !isMounted) return null;

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={handleClose}
        >
            {children(handleClose)}
        </ModalShell>
    );
}
