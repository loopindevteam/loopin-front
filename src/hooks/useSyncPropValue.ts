import { useState, type Dispatch, type SetStateAction } from 'react';

/** Keeps local state in sync when an external prop changes — during render, no useEffect. */
export function useSyncPropValue<T>(propValue: T): [T, Dispatch<SetStateAction<T>>] {
    const [localValue, setLocalValue] = useState(propValue);
    const [prevPropValue, setPrevPropValue] = useState(propValue);

    if (propValue !== prevPropValue) {
        setPrevPropValue(propValue);
        setLocalValue(propValue);
    }

    return [localValue, setLocalValue];
}
