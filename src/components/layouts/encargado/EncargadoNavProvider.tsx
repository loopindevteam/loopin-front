'use client';

import { useEncargadoNav } from '@/hooks/encargado/useEncargadoNav';
import { createNavContext } from '@/lib/createNavContext';

const { Provider: EncargadoNavProvider, useNavContext: useEncargadoNavContext } = createNavContext(
    useEncargadoNav,
    'useEncargadoNavContext must be used within EncargadoNavProvider'
);

export { EncargadoNavProvider, useEncargadoNavContext };
