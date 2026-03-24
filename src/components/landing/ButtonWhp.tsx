import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import useWhp from './hooks/useWhp';

interface WhatsAppFloatProps {
    message?: string;
    number?: string;
    position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
    showTooltip?: boolean;
    tooltipText?: string;
    autoShow?: boolean;
    autoShowDelay?: number;
}

const WHATSAPP_MESSAGE = "Quiero sumar Loopin App a mi comercio";

const WhatsAppFloat = ({
    message = WHATSAPP_MESSAGE,
    number = "5493512100595",
    position = 'bottom-right',
    showTooltip = true,
    tooltipText = "¿Necesitas ayuda? ¡Escríbenos!",
    autoShow = true,
    autoShowDelay = 6500 // Aparece después de todo: Navbar (2.4s) + Hero (3.5s) + animaciones (~0.6s)
}: WhatsAppFloatProps) => {
    const [isVisible, setIsVisible] = useState(!autoShow);
    const [showTooltipState, setShowTooltipState] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const { sendMessage, isLoading } = useWhp({ message, number });

    // Auto show después del delay
    useEffect(() => {
        if (autoShow) {
            const timer = setTimeout(() => {
                setIsVisible(true);
                // Mostrar tooltip después de aparecer
                setTimeout(() => setShowTooltipState(true), 500);
            }, autoShowDelay);

            return () => clearTimeout(timer);
        }
    }, [autoShow, autoShowDelay]);

    // Auto hide tooltip después de 5 segundos
    useEffect(() => {
        if (showTooltipState) {
            const timer = setTimeout(() => {
                setShowTooltipState(false);
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [showTooltipState]);

    const handleClick = () => {
        sendMessage();
        setShowTooltipState(false);
    };

    const handleCloseTooltip = (e: React.MouseEvent) => {
        e.stopPropagation();
        setShowTooltipState(false);
    };

    const getPositionClasses = () => {
        switch (position) {
            case 'bottom-left':
                return 'bottom-6 left-6';
            case 'top-right':
                return 'top-6 right-6';
            case 'top-left':
                return 'top-6 left-6';
            default:
                return 'bottom-6 right-6';
        }
    };

    const getTooltipPositionClasses = () => {
        switch (position) {
            case 'bottom-left':
                return 'bottom-full left-0 mb-3';
            case 'top-right':
                return 'top-full right-0 mt-3';
            case 'top-left':
                return 'top-full left-0 mt-3';
            default:
                return 'bottom-full right-0 mb-3';
        }
    };

    if (!isVisible) return null;

    return (
        <>
            <style jsx>{`
                @keyframes bounceIn {
                    0% {
                        opacity: 0;
                        transform: scale(0.3);
                    }
                    50% {
                        opacity: 1;
                        transform: scale(1.05);
                    }
                    70% {
                        transform: scale(0.95);
                    }
                    100% {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                @keyframes pulse {
                    0% {
                        box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.7);
                    }
                    70% {
                        box-shadow: 0 0 0 20px rgba(37, 211, 102, 0);
                    }
                    100% {
                        box-shadow: 0 0 0 0 rgba(37, 211, 102, 0);
                    }
                }

                @keyframes float {
                    0%, 100% {
                        transform: translateY(0px);
                    }
                    50% {
                        transform: translateY(-8px);
                    }
                }

                @keyframes tooltipSlide {
                    from {
                        opacity: 0;
                        transform: translateY(10px) scale(0.9);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                .whatsapp-button {
                    animation: bounceIn 0.6s ease-out;
                    transition: all 0.3s ease;
                }

                .whatsapp-button:hover {
                    transform: scale(1.1);
                }

                .whatsapp-button.floating {
                    animation: bounceIn 0.6s ease-out, float 3s ease-in-out infinite 1s;
                }

                .whatsapp-button.pulsing {
                    animation: bounceIn 0.6s ease-out, pulse 2s infinite 1s;
                }

                .tooltip-animation {
                    animation: tooltipSlide 0.3s ease-out;
                }

                .loading-spinner {
                    border: 2px solid #ffffff;
                    border-top: 2px solid transparent;
                    border-radius: 50%;
                    width: 20px;
                    height: 20px;
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>

            <div className={`fixed z-50 ${getPositionClasses()}`}>

                {/* WhatsApp Button */}
                <button
                    onClick={handleClick}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                    disabled={isLoading}
                    className={`
                        whatsapp-button
                        ${isHovered ? 'floating' : 'pulsing'}
                        w-16 h-16 bg-gradient-to-br from-[#25D366] to-[#128C7E] 
                        text-white rounded-full shadow-2xl
                        flex items-center justify-center
                        hover:shadow-3xl
                        focus:outline-none focus:ring-4 focus:ring-[#25D366]/30
                        disabled:opacity-70 disabled:cursor-not-allowed
                        relative overflow-hidden
                        group
                    `}
                    aria-label="Contactar por WhatsApp"
                >
                    {/* Background overlay en hover */}
                    <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-all duration-300 rounded-full"></div>

                    {/* Icon o loading */}
                    <div className="relative z-10">
                        {isLoading ? (
                            <div className="loading-spinner"></div>
                        ) : (
                            <svg
                                width="28"
                                height="28"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                            >
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.471 3.516" />
                            </svg>
                        )}
                    </div>

                    {/* Ripple effect */}
                    <div className="absolute inset-0 rounded-full border-2 border-[#25D366]/30 scale-100 group-active:scale-95 transition-transform duration-150"></div>
                </button>
            </div>
        </>
    );
};

export default WhatsAppFloat;