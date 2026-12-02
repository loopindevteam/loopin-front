# Mobile overlays (paridad web)

Single entry point: `useOverlay()` from `@/context/OverlayContext`.

## When to use what

| API | Use for | Native Alert? |
|-----|---------|---------------|
| `overlay.confirm(...)` | Binary decisions (generar cupón, adherirme, logout) | No |
| `overlay.result(...)` | Success / error outcomes with big check | No |
| `overlay.toast(...)` | Ephemeral feedback (copied code) | No |
| `InfoSheet` | Detail content (coupon/promo fields) | No |
| `Linking.openURL` | Maps / tel / WhatsApp | System only |

## Result presets

```ts
import { RESULT_PRESETS } from '@/components/modals';

overlay.result({
  ...RESULT_PRESETS.couponGenerated,
  onPrimary: () => router.push('/(cliente)/(tabs)/cupones'),
});

// Future: encargado confirms redemption
overlay.result(RESULT_PRESETS.redemptionConfirmed);
```

## Architecture

- `ModalShell` — shared backdrop + animated panel (center or bottom)
- `useAnimatedOverlay` — mount while closing (like web `useAnimatedModal`)
- `OverlayProvider` — mounted in `app/_layout.tsx`
- Features never import `Alert` from `react-native` for product UX
