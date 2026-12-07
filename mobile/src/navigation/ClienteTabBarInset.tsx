import { createContext, type PropsWithChildren, useContext } from 'react';

export const CLIENTE_TAB_BAR_HEIGHT = 88;

const ClienteTabBarInsetContext = createContext(0);

export function ClienteTabBarInsetProvider({ children }: PropsWithChildren) {
  return (
    <ClienteTabBarInsetContext.Provider value={CLIENTE_TAB_BAR_HEIGHT}>
      {children}
    </ClienteTabBarInsetContext.Provider>
  );
}

export function useClienteTabBarInset() {
  return useContext(ClienteTabBarInsetContext);
}
