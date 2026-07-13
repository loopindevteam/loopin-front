import { useRef, useState } from 'react';

/** Increments when `isOpen` goes false→true. Use as React `key` to remount form state. */
export function useOpenSession(isOpen: boolean): number {
    const [session, setSession] = useState(0);
    const wasOpenRef = useRef(isOpen);

    if (isOpen && !wasOpenRef.current) {
        setSession((current) => current + 1);
    }
    wasOpenRef.current = isOpen;

    return session;
}
