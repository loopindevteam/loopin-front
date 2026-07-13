import { useState } from 'react';

/**
 * Boolean flag reset when `isOpen` transitions to true — without useEffect.
 * Use for local close animations layered on top of `useAnimatedModal`.
 */
export function useAdjustOnOpen(isOpen: boolean, initial = false) {
    const [value, setValue] = useState(initial);
    const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

    if (isOpen !== prevIsOpen) {
        setPrevIsOpen(isOpen);
        if (isOpen) {
            setValue(initial);
        }
    }

    return [value, setValue] as const;
}
