import { useRouter, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme/tokens';
import { ENCARGADO_TAB_BAR_HEIGHT } from './EncargadoTabBarInset';

type TabRoute = 'dashboard' | 'ventas' | 'canjes' | 'productos' | 'cupones' | 'mas';

const TAB_ITEMS: { route: TabRoute; label: string; icon: AppIconName; activeIcon: AppIconName }[] = [
  { route: 'dashboard', label: 'Inicio', icon: 'grid-outline', activeIcon: 'grid' },
  { route: 'ventas', label: 'Ventas', icon: 'cart-outline', activeIcon: 'cart' },
  { route: 'canjes', label: 'Canjes', icon: 'swap-horizontal-outline', activeIcon: 'swap-horizontal' },
  { route: 'productos', label: 'Productos', icon: 'pricetags-outline', activeIcon: 'pricetags' },
  { route: 'cupones', label: 'Cupones', icon: 'ticket-outline', activeIcon: 'ticket' },
  { route: 'mas', label: 'Más', icon: 'ellipsis-horizontal-outline', activeIcon: 'ellipsis-horizontal' },
];

/** Rutas del menú Más (fuera de los tabs principales). */
const MAS_SECTION_SEGMENTS = ['/mas', '/clientes', '/equipo', '/config'] as const;

function isMasSection(pathname: string) {
  return MAS_SECTION_SEGMENTS.some(
    (seg) => pathname.endsWith(seg) || pathname.includes(`${seg}/`)
  );
}

function isOnTabRoot(pathname: string, route: TabRoute) {
  return pathname.endsWith(`/${route}`);
}

function isOnTabTree(pathname: string, route: TabRoute) {
  if (route === 'mas') return isMasSection(pathname);
  return pathname.endsWith(`/${route}`) || pathname.includes(`/${route}/`);
}

export function EncargadoPersistentTabBar() {
  const router = useRouter();
  const pathname = usePathname();

  function goToTab(route: TabRoute) {
    const href = `/(encargado)/${route}` as const;

    if (route === 'mas') {
      if (isOnTabRoot(pathname, 'mas')) return;
      router.push(href as never);
      return;
    }

    if (!isOnTabTree(pathname, route)) {
      router.push(href as never);
      return;
    }
    // Ya en la raíz del tab → no re-navegar.
    if (isOnTabRoot(pathname, route)) return;
    // En una subruta (p. ej. /ventas/nuevo) → volver a la lista del tab.
    router.replace(href as never);
  }

  return (
    <View style={styles.root}>
      {TAB_ITEMS.map((item) => {
        const focused = isOnTabTree(pathname, item.route);

        return (
          <Pressable
            key={item.route}
            accessibilityLabel={item.label}
            accessibilityRole="tab"
            accessibilityState={focused ? { selected: true } : {}}
            onPress={() => goToTab(item.route)}
            style={styles.tabItem}
          >
            <AppIcon
              color={focused ? colors.primary : colors.textMuted}
              name={focused ? item.activeIcon : item.icon}
              size={22}
            />
            <AppText style={[styles.label, focused ? styles.labelActive : null]} variant="caption">
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    bottom: 0,
    height: ENCARGADO_TAB_BAR_HEIGHT,
    left: 0,
    position: 'absolute',
    right: 0,
    width: '100%',
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
    height: ENCARGADO_TAB_BAR_HEIGHT,
    justifyContent: 'center',
  },
  label: {
    color: colors.textMuted,
    fontSize: 10,
  },
  labelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
});
