import React from 'react';
import { RefreshCw } from 'lucide-react';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';

interface PullToRefreshWrapperProps {
    children: React.ReactNode;
    enabled?: boolean;
}

export const PullToRefreshWrapper: React.FC<PullToRefreshWrapperProps> = ({
    children,
    enabled = true
}) => {
    const {
        containerRef,
        pullDistance,
        isRefreshing,
        isDragging,
        opacity,
        scale,
        rotation
    } = usePullToRefresh({
        enabled: enabled && typeof window !== 'undefined' && window.innerWidth < 768
    });

    return (
        <div 
            ref={containerRef}
            className="relative min-h-screen"
            style={{
                touchAction: 'pan-x pinch-zoom',
                userSelect: 'none',
                WebkitUserSelect: 'none',
                WebkitTouchCallout: 'none',
            }}
        >
            {/* Barra de progreso superior */}
            {(isDragging || isRefreshing) && (
                <div
                    className="fixed top-0 left-0 w-full z-[999] transition-all duration-100"
                    style={{
                        height: `${Math.min(pullDistance * 0.05, 4)}px`,
                        backgroundColor: 'var(--violet)',
                        opacity: opacity,
                    }}
                />
            )}

            {/* Indicador circular */}
            {(isDragging || isRefreshing) && (
                <div
                    className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[999] flex items-center justify-center transition-all duration-100"
                    style={{
                        transform: `translateX(-50%) translateY(${Math.min(pullDistance - 40, 0)}px)`,
                        opacity: opacity,
                    }}
                >
                    <div className="bg-white/95 backdrop-blur-sm rounded-full p-3 shadow-xl border border-gray-200">
                        <RefreshCw
                            size={20}
                            className={`text-[var(--violet)] transition-transform duration-100 ${
                                isRefreshing ? 'animate-spin' : ''
                            }`}
                            style={{
                                transform: `scale(${scale}) rotate(${rotation}deg)`,
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Contenido */}
            <div 
                style={{
                    transform: isDragging ? `translateY(${Math.min(pullDistance * 0.3, 30)}px)` : 'translateY(0)',
                    transition: isDragging ? 'none' : 'transform 0.3s ease',
                }}
            >
                {children}
            </div>
        </div>
    );
};