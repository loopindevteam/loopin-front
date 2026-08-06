// @joapozzo/ui-client
//
// Paquete de componentes de UI compartidos entre loopin-front (mobile,
// React Native) y loopin-web-test (web, Next.js + react-native-web).
// Ver /Users/joaquinpozzo/.claude/plans/mossy-spinning-tarjan.md.

export const UI_CLIENT_VERSION = "0.0.0";

export { Button } from "./Button";
export type { ButtonProps, ButtonVariant } from "./Button";
export { Card } from "./Card";
export type { CardProps } from "./Card";
export { Stack } from "./Stack";
export type { StackProps } from "./Stack";
export { Inline } from "./Inline";
export type { InlineProps } from "./Inline";
export { Divider } from "./Divider";
export { ClienteHeroHeader } from "./ClienteHeroHeader";
export type {
  ClienteHeroHeaderProps,
  ClienteHeroAction,
} from "./ClienteHeroHeader";
