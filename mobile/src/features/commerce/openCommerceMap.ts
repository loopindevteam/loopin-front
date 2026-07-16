import { Alert, Linking, Platform } from 'react-native';

export async function openCommerceMap(businessName: string, address: string) {
  const query = encodeURIComponent(`${businessName}, ${address}`);
  const nativeUrl = Platform.select({
    ios: `maps://?q=${query}`,
    android: `geo:0,0?q=${query}`,
    default: `https://www.google.com/maps/search/?api=1&query=${query}`,
  });
  const fallback = `https://www.google.com/maps/search/?api=1&query=${query}`;

  try {
    if (nativeUrl && (await Linking.canOpenURL(nativeUrl))) {
      await Linking.openURL(nativeUrl);
      return;
    }
    await Linking.openURL(fallback);
  } catch {
    Alert.alert('No pudimos abrir el mapa', 'Copiá la dirección e intentá nuevamente.');
  }
}
