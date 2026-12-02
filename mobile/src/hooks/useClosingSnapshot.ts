import { useRef } from 'react';

/**
 * Keep the last visible payload while a close animation runs
 * (parent often clears options as soon as visible=false).
 */
export function useClosingSnapshot<T>(visible: boolean, value: T): T {
  const snapshot = useRef(value);
  if (visible) {
    snapshot.current = value;
  }
  return visible ? value : snapshot.current;
}
