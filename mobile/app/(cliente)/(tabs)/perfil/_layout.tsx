import { Stack } from 'expo-router';
import { stackGestureScreenOptions } from '@/navigation/stackScreenOptions';

/**
 * Nested stack under the Perfil tab so the bottom tab bar stays visible
 * while drilling into datos / completar / soporte.
 */
export default function PerfilStackLayout() {
  return (
    <Stack screenOptions={stackGestureScreenOptions}>
      <Stack.Screen name="index" />
      <Stack.Screen name="datos" />
      <Stack.Screen name="completar" />
      <Stack.Screen name="soporte" />
    </Stack>
  );
}
