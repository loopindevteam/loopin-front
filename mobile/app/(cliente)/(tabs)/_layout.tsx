import { createMaterialTopTabNavigator, type MaterialTopTabBarProps } from '@react-navigation/material-top-tabs';
import { withLayoutContext } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AppIcon, type AppIconName } from '@/components/ui/AppIcon';
import {
  CLIENTE_TAB_BAR_HEIGHT,
  ClienteTabBarInsetProvider,
} from '@/navigation/ClienteTabBarInset';
import { colors, gradients } from '@/theme/tokens';

const { Navigator } = createMaterialTopTabNavigator();
const SwipeTabs = withLayoutContext(Navigator);

const TAB_ITEMS: Record<
  string,
  { label: string; icon: AppIconName; activeIcon: AppIconName; central?: boolean }
> = {
  explorar: {
    label: 'Explorar',
    icon: 'compass-outline',
    activeIcon: 'compass',
  },
  cupones: {
    label: 'Cupones',
    icon: 'ticket-outline',
    activeIcon: 'ticket',
  },
  home: {
    label: 'Inicio',
    icon: 'home-outline',
    activeIcon: 'home',
    central: true,
  },
  credenciales: {
    label: 'Credenciales',
    icon: 'card-outline',
    activeIcon: 'card',
  },
  perfil: {
    label: 'Perfil',
    icon: 'person-outline',
    activeIcon: 'person',
  },
};

function ClienteBottomTabBar({ state, navigation, position }: MaterialTopTabBarProps) {
  const { width } = useWindowDimensions();

  return (
    <View style={styles.tabBar}>
      <Svg
        height="100%"
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        width={width}
      >
        <Circle cx={width / 2} cy={14} fill={colors.surface} r={42} />
      </Svg>
      {state.routes.map((route, index) => {
        const item = TAB_ITEMS[route.name];
        if (!item) return null;

        const focused = state.index === index;
        const activeOpacity = position.interpolate({
          inputRange: [index - 1, index, index + 1],
          outputRange: [0, 1, 0],
          extrapolate: 'clamp',
        });
        const inactiveOpacity = position.interpolate({
          inputRange: [index - 1, index, index + 1],
          outputRange: [1, 0, 1],
          extrapolate: 'clamp',
        });
        const activeScale = position.interpolate({
          inputRange: [index - 1, index, index + 1],
          outputRange: [0.86, 1, 0.86],
          extrapolate: 'clamp',
        });

        function handlePress() {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        }

        return (
          <Pressable
            key={route.key}
            accessibilityLabel={item.label}
            accessibilityRole="tab"
            accessibilityState={focused ? { selected: true } : {}}
            onPress={handlePress}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            style={({ pressed }) => [
              styles.tabItem,
              item.central && styles.centralSlot,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.iconWrap, item.central && styles.centralButtonShadow]}>
              {item.central ? (
                <LinearGradient
                  colors={gradients.brand.colors}
                  end={{ x: 1, y: 1 }}
                  locations={gradients.brand.locations}
                  start={{ x: 0, y: 0 }}
                  style={styles.centralButton}
                />
              ) : null}
              <Animated.View style={[styles.iconLayer, { opacity: inactiveOpacity }]}>
                <AppIcon
                  color={item.central ? colors.surface : colors.textMuted}
                  name={item.icon}
                  size={item.central ? 30 : 29}
                />
              </Animated.View>
              <Animated.View
                style={[
                  styles.iconLayer,
                  {
                    opacity: activeOpacity,
                    transform: [{ scale: activeScale }],
                  },
                ]}
              >
                <AppIcon
                  color={item.central ? colors.surface : colors.primary}
                  name={item.activeIcon}
                  size={item.central ? 30 : 29}
                />
              </Animated.View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function ClienteTabsLayout() {
  return (
    <ClienteTabBarInsetProvider>
      <SwipeTabs
        initialRouteName="home"
        tabBarPosition="bottom"
        tabBar={(props) => <ClienteBottomTabBar {...props} />}
        screenOptions={{
          animationEnabled: true,
          lazy: true,
          lazyPreloadDistance: 1,
          swipeEnabled: true,
        }}
      >
        <SwipeTabs.Screen name="explorar" options={{ title: 'Explorar' }} />
        <SwipeTabs.Screen name="cupones" options={{ title: 'Cupones' }} />
        <SwipeTabs.Screen name="home" options={{ title: 'Inicio' }} />
        <SwipeTabs.Screen name="credenciales" options={{ title: 'Credenciales' }} />
        <SwipeTabs.Screen name="perfil" options={{ title: 'Perfil' }} />
      </SwipeTabs>
    </ClienteTabBarInsetProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    bottom: 0,
    flexDirection: 'row',
    height: CLIENTE_TAB_BAR_HEIGHT,
    left: 0,
    position: 'absolute',
    right: 0,
    width: '100%',
    zIndex: 10,
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
    height: CLIENTE_TAB_BAR_HEIGHT,
    justifyContent: 'center',
    transform: [{ translateY: -10 }],
  },
  centralSlot: {
    zIndex: 2,
  },
  iconWrap: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  iconLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centralButtonShadow: {
    borderRadius: 32,
    elevation: 5,
    height: 64,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    transform: [{ translateY: -20 }],
    width: 64,
  },
  centralButton: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
  },
  pressed: {
    opacity: 0.72,
  },
});
