import { Image } from 'react-native';

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <Image
      accessibilityLabel="Poró"
      source={require('../assets/logo.png')}
      style={{ width: size, height: size, borderRadius: size / 2 }}
    />
  );
}
