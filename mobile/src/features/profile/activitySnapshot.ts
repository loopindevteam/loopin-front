import * as SecureStore from 'expo-secure-store';

const POINTS_SNAPSHOT_PREFIX = 'loopin.mobile.activity.pointsSnapshot';

function snapshotKey(userKey: string) {
  return `${POINTS_SNAPSHOT_PREFIX}.${userKey}`;
}

export async function readPointsSnapshot(userKey: string): Promise<number | null> {
  if (!userKey) return null;
  try {
    const raw = await SecureStore.getItemAsync(snapshotKey(userKey));
    if (raw == null) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

export async function writePointsSnapshot(userKey: string, points: number): Promise<void> {
  if (!userKey) return;
  try {
    await SecureStore.setItemAsync(snapshotKey(userKey), String(points));
  } catch {
    // Snapshot is best-effort UX only.
  }
}
