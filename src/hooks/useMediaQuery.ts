"use client";
import { useSyncExternalStore } from 'react';

function subscribe(onStoreChange: () => void) {
    onStoreChange();
    return () => {};
}

function getClientSnapshot() {
    return true;
}

function getServerSnapshot() {
    return false;
}

function useIsClient() {
    return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

export function useMediaQuery(query: string) {
    const isClient = useIsClient();

    return useSyncExternalStore(
        (onStoreChange) => {
            if (typeof window === 'undefined') return () => {};
            const media = window.matchMedia(query);
            media.addEventListener('change', onStoreChange);
            return () => media.removeEventListener('change', onStoreChange);
        },
        () => (isClient ? window.matchMedia(query).matches : false),
        () => false
    );
}
