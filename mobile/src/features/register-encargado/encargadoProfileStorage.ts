import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'loopin_encargado_profile';

export type EncargadoProfileDraft = {
  es_nom: string;
  es_ape: string;
};

export async function saveEncargadoProfile(profile: EncargadoProfileDraft): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(profile));
}

export async function readEncargadoProfile(): Promise<EncargadoProfileDraft | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as EncargadoProfileDraft;
    if (parsed.es_nom?.trim() && parsed.es_ape?.trim()) {
      return { es_nom: parsed.es_nom.trim(), es_ape: parsed.es_ape.trim() };
    }
  } catch {
    // ignore corrupt storage
  }
  return null;
}

export async function clearEncargadoProfile(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
