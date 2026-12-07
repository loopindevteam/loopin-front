import { StyleSheet, View } from 'react-native';
import { colors, radius } from '@/theme/tokens';
import { AppIcon, type AppIconName } from './AppIcon';

type RowIconProps = {
  name: AppIconName;
  color?: string;
  backgroundColor?: string;
  size?: number;
};

export function RowIcon({ name, color = colors.primary, backgroundColor = colors.surfaceElevated, size = 20 }: RowIconProps) {
  return (
    <View style={[styles.root, { backgroundColor }]}>
      <AppIcon color={color} name={name} size={size} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: radius.md,
  },
});
