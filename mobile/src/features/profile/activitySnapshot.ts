import * as SecureStore from 'expo-secure-store';

const POINTS_SNAPSHOT_KEY = 'loopin.mobile.activity.pointsSnapshot';

export async function readPointsSnapshot(): Promise<number | null> {
  try {
    const raw = await SecureStore.getItemAsync(POINTS_SNAPSHOT_KEY);
    if (raw == null) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

export async function writePointsSnapshot(points: number): Promise<void> {
  try {
    await SecureStore.setItemAsync(POINTS_SNAPSHOT_KEY, String(points));
  } catch {
    // Snapshot is best-effort UX only.
  }
}
