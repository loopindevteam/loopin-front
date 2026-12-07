import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

type GoogleIconProps = {
  size?: number;
};

export function GoogleIcon({ size = 20 }: GoogleIconProps) {
  return (
    <Image
      contentFit="contain"
      source={require('./google-icon.svg')}
      style={[styles.icon, { height: size, width: size }]}
    />
  );
}

const styles = StyleSheet.create({
  icon: {
    flexShrink: 0,
  },
});
