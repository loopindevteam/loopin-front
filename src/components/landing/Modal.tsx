import type { ReactNode } from 'react';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { openGoogleForm } from '@/utils/imageUrl';

export interface ModalAction {
    label: string;
    onClick: () => void;
}

interface ModalProps {
    isOpen: boolean;
    closeModal: () => void;
    /** Contenido por defecto de la landing si no se pasa `children` ni `title`. */
    variant?: 'coming-soon' | 'custom';
    title?: string;
    message?: string;
    icon?: ReactNode;
    children?: ReactNode;
    primaryAction?: ModalAction;
    secondaryAction?: ModalAction;
}

const Modal = ({
    isOpen,
    closeModal,
    variant = 'coming-soon',
    title,
    message,
    icon,
    children,
    primaryAction,
    secondaryAction,
}: ModalProps) => {
    const [isClosing, setIsClosing] = useAdjustOnOpen(isOpen);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            closeModal();
            setIsClosing(false);
        }, 300);
    };

    if (!isOpen) return null;

    const isCustom = variant === 'custom' || Boolean(title || message || children);

    return (
        <>
            <div
                className={`fixed inset-0 bg-[rgba(0,0,0,0.3)] backdrop-blur-sm flex items-center justify-center z-50 ${
                    isClosing ? 'animate-fade-out' : 'animate-fade-in'
                }`}
            >
                <button
                    type="button"
                    aria-label="Cerrar"
                    className="absolute inset-0 w-full h-full border-0 p-0 backdrop-blur-sm bg-black/60 cursor-default"
                    onClick={handleClose}
                />
                <div
                    className={`bg-white rounded-2xl p-6 sm:p-8 md:p-10 max-w-sm sm:max-w-md md:max-w-lg w-11/12 text-center shadow-2xl border border-violet-100 relative ${
                        isClosing ? 'animate-slide-down' : 'animate-slide-up'
                    }`}
                >
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute top-3 right-3 sm:top-5 sm:right-5 w-8 h-8 rounded-full flex items-center justify-center text-violet-400 hover:bg-violet-50 hover:text-violet-600 transition-all duration-200 text-xl sm:text-2xl leading-none"
                    >
                        ×
                    </button>

                    {isCustom ? (
                        <div className="mb-2">
                            {icon ? (
                                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-violet-50 to-purple-50 rounded-full mx-auto mb-6 flex items-center justify-center shadow-sm">
                                    {icon}
                                </div>
                            ) : null}

                            {title ? (
                                <h2 className="text-violet-600 text-2xl sm:text-3xl font-bold mb-3 tracking-tight">
                                    {title}
                                </h2>
                            ) : null}

                            {message ? (
                                <p className="text-violet-700 text-sm sm:text-base mb-6">{message}</p>
                            ) : null}

                            {children}

                            {(primaryAction || secondaryAction) && (
                                <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
                                    {secondaryAction ? (
                                        <button
                                            type="button"
                                            onClick={secondaryAction.onClick}
                                            className="border border-violet-200 text-violet-700 font-semibold py-3 px-6 rounded-full transition-all duration-200 hover:bg-violet-50 text-sm sm:text-base"
                                        >
                                            {secondaryAction.label}
                                        </button>
                                    ) : null}
                                    {primaryAction ? (
                                        <button
                                            type="button"
                                            onClick={primaryAction.onClick}
                                            className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 text-sm sm:text-base"
                                        >
                                            {primaryAction.label}
                                        </button>
                                    ) : null}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="mb-6">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-violet-50 to-purple-50 rounded-full mx-auto mb-6 flex items-center justify-center shadow-sm">
                                <span className="text-3xl sm:text-4xl">⏰</span>
                            </div>

                            <h2 className="text-violet-600 text-2xl sm:text-3xl md:text-4xl font-bold mb-3 tracking-tight">
                                Próximamente
                            </h2>

                            <p className="text-violet-500 text-lg sm:text-xl font-semibold mb-6">
                                En agosto para todo el mundo
                            </p>

                            <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl p-4 sm:p-5 mb-6 border border-violet-100">
                                <p className="text-violet-700 text-sm sm:text-base font-medium mb-3">
                                    Si sos comercio, ya podés guardar tu lugar
                                </p>

                                <button
                                    type="button"
                                    onClick={openGoogleForm}
                                    className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 text-sm sm:text-base"
                                >
                                    Sumate ahora
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Modal;
