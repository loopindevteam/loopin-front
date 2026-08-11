"use client";

import {
  createContext,
  useContext,
  type CSSProperties,
  type ReactNode,
} from "react";

// Shim web de react-native-safe-area-context.
// Turbopack no prioriza *.web.js sobre *.js (vercel/next.js#91117), así que el
// entry nativo termina importando codegenNativeComponent con sintaxis Flow y
// el build falla. Aliaseamos el paquete entero a este módulo en next.config.

export type EdgeInsets = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Metrics = {
  insets: EdgeInsets;
  frame: Rect;
};

const ZERO_INSETS: EdgeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const ZERO_FRAME: Rect = { x: 0, y: 0, width: 0, height: 0 };

export const SafeAreaInsetsContext = createContext<EdgeInsets | null>(ZERO_INSETS);
export const SafeAreaFrameContext = createContext<Rect | null>(ZERO_FRAME);

export function useSafeAreaInsets(): EdgeInsets {
  return useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
}

export function useSafeAreaFrame(): Rect {
  return useContext(SafeAreaFrameContext) ?? ZERO_FRAME;
}

type ProviderProps = {
  children?: ReactNode;
  initialMetrics?: Metrics | null;
  style?: CSSProperties;
};

export function SafeAreaProvider({ children, style }: ProviderProps) {
  return <div style={style}>{children}</div>;
}

type SafeAreaViewProps = {
  children?: ReactNode;
  style?: CSSProperties;
  edges?: unknown;
};

export function SafeAreaView({ children, style }: SafeAreaViewProps) {
  return <div style={style}>{children}</div>;
}

export const initialWindowMetrics: Metrics | null = null;
export const initialWindowSafeAreaInsets: EdgeInsets | null = null;
