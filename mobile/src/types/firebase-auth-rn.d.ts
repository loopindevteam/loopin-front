export {};

// `@firebase/auth@1.10.8` exporta `getReactNativePersistence` en runtime
// (`dist/rn/index.rn.d.ts`) pero no lo reexporta desde la superficie
// pública de tipos que TS realmente resuelve (`dist/auth-public.d.ts`) —
// gap conocido del SDK modular de Firebase. Augmentamos el módulo acá,
// una sola vez, en vez de castear/`@ts-expect-error` en cada call site.
// El `export {}` de arriba es necesario para que TS trate este archivo
// como módulo y el `declare module` de abajo augmente en vez de
// reemplazar los tipos reales de `@firebase/auth`.
// `ReactNativeAsyncStorage` y `Persistence` sí están en la superficie
// pública, así que quedan disponibles sin reimportarlos.
declare module '@firebase/auth' {
  export function getReactNativePersistence(
    storage: ReactNativeAsyncStorage
  ): Persistence;
}
