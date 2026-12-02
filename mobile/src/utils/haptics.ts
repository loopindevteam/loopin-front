import { AccessibilityInfo, Platform, Vibration } from 'react-native';

let reduceMotion = false;

void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
  reduceMotion = enabled;
});
AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
  reduceMotion = enabled;
});

/** Light tap — navigation, tabs, secondary actions. */
export function hapticLight() {
  if (reduceMotion) return;
  if (Platform.OS === 'android') {
    Vibration.vibrate(12);
    return;
  }
  Vibration.vibrate(1);
}

/** Soft success pulse — generate coupon, save profile. */
export function hapticSuccess() {
  if (reduceMotion) return;
  if (Platform.OS === 'android') {
    Vibration.vibrate([0, 18, 40, 18]);
    return;
  }
  Vibration.vibrate([0, 8, 40, 8]);
}

/** Error / blocked action. */
export function hapticWarning() {
  if (reduceMotion) return;
  if (Platform.OS === 'android') {
    Vibration.vibrate([0, 30, 50, 30]);
    return;
  }
  Vibration.vibrate([0, 12, 40, 12]);
}
