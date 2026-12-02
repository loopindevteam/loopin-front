import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme/tokens';

export function Divider() {
  return <View style={styles.root} />;
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
});
