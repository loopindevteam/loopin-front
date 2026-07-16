import { Tabs } from 'expo-router';
import { AppIcon } from '@/components/ui/AppIcon';
import { colors } from '@/theme/tokens';

export default function ClienteTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size, focused }) => (
            <AppIcon color={color} name={focused ? 'home' : 'home-outline'} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="explorar"
        options={{
          title: 'Explorar',
          tabBarIcon: ({ color, size, focused }) => (
            <AppIcon color={color} name={focused ? 'compass' : 'compass-outline'} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="cupones"
        options={{
          title: 'Cupones',
          tabBarIcon: ({ color, size, focused }) => (
            <AppIcon color={color} name={focused ? 'ticket' : 'ticket-outline'} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="credenciales"
        options={{
          title: 'Credenciales',
          tabBarIcon: ({ color, size, focused }) => (
            <AppIcon color={color} name={focused ? 'card' : 'card-outline'} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size, focused }) => (
            <AppIcon color={color} name={focused ? 'person' : 'person-outline'} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
