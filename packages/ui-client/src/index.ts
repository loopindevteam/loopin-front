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
export { Badge } from "./Badge";
export type { BadgeProps, BadgeTone } from "./Badge";
export { EmptyState } from "./EmptyState";
export type { EmptyStateProps } from "./EmptyState";
export { ErrorState } from "./ErrorState";
export type { ErrorStateProps } from "./ErrorState";
export { TextField } from "./TextField";
export type { TextFieldProps } from "./TextField";
export { ModalShell } from "./ModalShell";
export type { ModalShellProps, ModalShellSize, ModalShellPlacement } from "./ModalShell";
export { useAnimatedOverlay, OVERLAY_ANIMATION_MS } from "./useAnimatedOverlay";
export { ToastHost } from "./ToastHost";
export type { ToastHostProps, ToastHostVariant } from "./ToastHost";
export {
  SkeletonBox,
  SkeletonLine,
  HorizontalSkeletonTrack,
  ListRowSkeleton,
  ProfileHeaderSkeleton,
  RepeatSkeleton,
} from "./Skeleton";
export { CouponTicketCard } from "./CouponTicketCard";
export type {
  CouponTicketCardProps,
  CouponTicketVariant,
  CouponTicketStatus,
  CouponTicketIcons,
} from "./CouponTicketCard";
export {
  COUPON_TICKET_COMPACT_WIDTH,
  COUPON_TICKET_COMPACT_HEIGHT,
  COUPON_TICKET_OFFER_WIDTH,
} from "./CouponTicketCard";
