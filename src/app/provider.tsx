"use client";

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { useState } from 'react';
import { defaultMutationOptions, defaultQueryOptions } from '@/lib/react-query/queryConfig';

export default function Providers({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: defaultQueryOptions,
                    mutations: defaultMutationOptions,
                },
            })
    );

    return (
        <MotionConfig reducedMotion="user">
            <LazyMotion features={domAnimation} strict>
                <QueryClientProvider client={queryClient}>
                    {children}
                    <ReactQueryDevtools initialIsOpen={false} />
                </QueryClientProvider>
            </LazyMotion>
        </MotionConfig>
    );
}
