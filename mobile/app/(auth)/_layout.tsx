import { Stack } from 'expo-router';
import { stackGestureScreenOptions } from '@/navigation/stackScreenOptions';

export default function AuthLayout() {
  return <Stack screenOptions={stackGestureScreenOptions} />;
}
