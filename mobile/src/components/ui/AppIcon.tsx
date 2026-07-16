import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { colors } from '@/theme/tokens';

export type AppIconName = ComponentProps<typeof Ionicons>['name'];

type AppIconProps = {
  color?: string;
  name: AppIconName;
  size?: number;
};

export function AppIcon({ color = colors.text, name, size = 22 }: AppIconProps) {
  return <Ionicons color={color} name={name} size={size} />;
}
