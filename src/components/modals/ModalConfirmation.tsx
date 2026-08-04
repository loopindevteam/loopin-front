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

    // Solo estos dos tipos son responsabilidad de este modal - un check amplio
    // como `modalType !== null` hace que este shell (y su scrim propio, por
    // encima incluso del overlay de BirthdayGiftModal) se abra vacío cada vez
    // que CUALQUIER otro modal está abierto (cumpleaños, cupón, etc.),
    // apilando dos overlays a la vez.
    const isOpen = modalType === "confirmDelete" || modalType === "addRest";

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
