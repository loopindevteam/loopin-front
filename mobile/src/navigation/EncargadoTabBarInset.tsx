import { createContext, type PropsWithChildren, useContext } from 'react';

export const ENCARGADO_TAB_BAR_HEIGHT = 72;
export const ENCARGADO_TOP_BAR_HEIGHT = 96;

const EncargadoTabBarInsetContext = createContext(0);

export function EncargadoTabBarInsetProvider({ children }: PropsWithChildren) {
  return (
    <EncargadoTabBarInsetContext.Provider value={ENCARGADO_TAB_BAR_HEIGHT}>
      {children}
    </EncargadoTabBarInsetContext.Provider>
  );
}

export function useEncargadoTabBarInset() {
  return useContext(EncargadoTabBarInsetContext);
}
