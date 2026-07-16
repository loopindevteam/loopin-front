# Mobile native release checklist

## Reproducible variants

- Local development uses `APP_VARIANT=development` and `com.joaquinpozzo.loopin.dev` on iOS.
- Internal QA uses `APP_VARIANT=preview` and separate preview identifiers.
- Store builds use `APP_VARIANT=production` and the official `com.loopin.app` identifiers.
- Never change bundle identifiers directly in Xcode as the source of truth; use `mobile/app.config.js`.
- CocoaPods modular headers and the Xcode 26 `fmt` workaround live in `mobile/plugins/with-ios-build-fixes.js` and must survive `expo prebuild`.
- Google OAuth clients must exist separately for every bundle/package identifier used.

## Release commands

```bash
cd mobile
pnpm run config:development
pnpm run config:production
eas build --profile preview --platform all
eas build --profile production --platform all
eas submit --profile production --platform ios
eas submit --profile production --platform android
```

## Google login

- Enable Google in Firebase Authentication.
- Create/configure OAuth clients for `com.loopin.app` on Android and iOS.
- Add Android debug, EAS upload and Play App Signing SHA-1/SHA-256 fingerprints in Firebase.
- Complete the three `EXPO_PUBLIC_GOOGLE_*` variables from `mobile/.env.example`.
- Rebuild the native application after changing OAuth or config plugins. Google Sign-In does not work in Expo Go.
- Test an existing cliente, a new Google account without cliente profile, cancellation and account-disabled errors.
- Before App Store submission, add an equivalent privacy-preserving login option for iOS (normally Sign in with Apple) and test account linking.

## Offline and economic actions

- Cached catalog/profile/history may remain visible with an offline notice.
- Creating a credential, generating a coupon and redeeming a points code must fail closed without confirmed connectivity.
- Mutations use `retry: 0`; they must never be queued locally.
- Backend remains authoritative for balance, stock, code use, idempotency and duplicate requests.
- Test airplane mode before opening a confirmation, during confirmation and immediately after the request.

## Store readiness

- Production icon and light splash source are configured from `mobile/assets`; visually verify Android adaptive-icon safe zones and the iOS icon on real devices.
- Define final display name, marketing version/build numbers and privacy policy links.
- Add crash reporting and release/environment metadata without recording tokens or coupon codes.
- Validate deep links, universal/app links and recovery behavior after reinstall.
- Review accessibility, dynamic text, dark mode, keyboard, safe areas and reduced motion.
- Test permission-denied paths before adding camera, location or notifications.
- Validate cold start, background/foreground, expired sessions and token refresh.
- Run smoke tests on a physical low/mid-range Android device and a supported iPhone.
- Prepare App Store privacy declarations and Google Play Data Safety based on actual collected data.
- Add account deletion inside the app and a public deletion/privacy URL before store submission.
