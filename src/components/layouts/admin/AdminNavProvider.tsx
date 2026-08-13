'use client';

import { useAdminNav } from '@/hooks/admin/useAdminNav';
import { createNavContext } from '@/lib/createNavContext';

const { Provider: AdminNavProvider, useNavContext: useAdminNavContext } = createNavContext(
    useAdminNav,
    'useAdminNavContext must be used within AdminNavProvider'
);

export { AdminNavProvider, useAdminNavContext };
