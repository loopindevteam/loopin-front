// @joapozzo/ui-client
//
// Paquete de componentes de UI compartidos entre loopin-front (mobile,
// React Native) y loopin-web-test (web, Next.js + react-native-web).
// Todavía no exporta componentes reales: esta primera versión solo
// valida el pipeline de build + publicación (Fase 0 del plan). El primer
// componente real (Button) se suma en la Fase 1, junto con la
// verificación de que react-native-web renderiza correctamente dentro
// de este Next.js (Turbopack).

export const UI_CLIENT_VERSION = "0.0.0";

export { SpikeProbe } from "./SpikeProbe";
export { Button } from "./Button";
export type { ButtonProps, ButtonVariant } from "./Button";
