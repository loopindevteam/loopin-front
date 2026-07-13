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

export function useIsHydrated() {
    return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
