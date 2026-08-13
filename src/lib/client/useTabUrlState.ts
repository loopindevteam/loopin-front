'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export interface UseTabUrlStateOptions<T extends string> {
    param?: string;
    defaultValue: T;
    parse: (raw?: string | null) => T;
    enabled?: boolean;
}

export function useTabUrlState<T extends string>({
    param = 'tab',
    defaultValue,
    parse,
    enabled = true,
}: UseTabUrlStateOptions<T>) {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const router = useRouter();

    const tab = useMemo(
        () => parse(searchParams.get(param)),
        [searchParams, param, parse]
    );

    const setTab = useCallback(
        (nextTab: T) => {
            if (!enabled) return;
            const next = new URLSearchParams(searchParams.toString());
            if (nextTab === defaultValue) {
                next.delete(param);
            } else {
                next.set(param, nextTab);
            }
            const query = next.toString();
            router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
        },
        [defaultValue, enabled, param, pathname, router, searchParams]
    );

    return { tab, setTab };
}
