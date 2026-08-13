import { useRef } from 'react';
import { useOpenSession } from './useOpenSession';

/** Runs `onReset` once each time the modal opens (false→true). */
export function useResetOnOpenSession(isOpen: boolean, onReset: () => void): number {
    const openSession = useOpenSession(isOpen);
    const prevSessionRef = useRef(openSession);

    if (openSession !== prevSessionRef.current) {
        prevSessionRef.current = openSession;
        onReset();
    }

    return openSession;
}
