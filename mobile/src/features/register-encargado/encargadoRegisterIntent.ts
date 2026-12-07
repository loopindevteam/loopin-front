import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'loopin_encargado_register_intent';

export async function setEncargadoRegisterIntent(): Promise<void> {
  await AsyncStorage.setItem(KEY, '1');
}

export async function clearEncargadoRegisterIntent(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}

export async function hasEncargadoRegisterIntent(): Promise<boolean> {
  const value = await AsyncStorage.getItem(KEY);
  return value === '1';
}
