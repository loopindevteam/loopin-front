import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';
import { AppIcon, type AppIconName, AppText, Card, Inline, Screen, ScreenHeader, Stack } from '@/components/ui';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors } from '@/theme/tokens';

const MENU_ITEMS: {
  href: '/(encargado)/clientes' | '/(encargado)/equipo' | '/(encargado)/config';
  label: string;
  icon: AppIconName;
}[] = [
  { href: '/(encargado)/clientes', label: 'Clientes', icon: 'people-outline' },
  { href: '/(encargado)/equipo', label: 'Equipo', icon: 'people-circle-outline' },
  { href: '/(encargado)/config', label: 'Configuración', icon: 'settings-outline' },
];

export default function MasScreen() {
  const router = useRouter();
  const tabBarInset = useEncargadoTabBarInset();

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader title="Más" />
      <Stack gap="sm">
        {MENU_ITEMS.map((item) => (
          <Pressable key={item.href} accessibilityRole="button" onPress={() => router.push(item.href)}>
            <Card>
              <Inline justify="space-between">
                <Inline gap="md">
                  <AppIcon color={colors.primary} name={item.icon} size={22} />
                  <AppText>{item.label}</AppText>
                </Inline>
                <AppIcon color={colors.textMuted} name="chevron-forward" size={18} />
              </Inline>
            </Card>
          </Pressable>
        ))}
      </Stack>
    </Screen>
  );
}
