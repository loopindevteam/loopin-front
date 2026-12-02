import type { PersistedClient } from '@tanstack/react-query-persist-client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('expo-sqlite', () => ({
  openDatabaseAsync: vi.fn(),
}));

import {
  createSQLiteQueryPersister,
  MOBILE_QUERY_CACHE_BUSTER,
} from './persistence';

function createClientSnapshot(value: unknown): PersistedClient {
  return {
    timestamp: Date.now(),
    buster: MOBILE_QUERY_CACHE_BUSTER,
    clientState: {
      mutations: [],
      queries: [
        {
          queryHash: 'test',
          queryKey: ['mobile', 'auth', 'profile'],
          state: {
            data: value,
            dataUpdateCount: 1,
            dataUpdatedAt: Date.now(),
            error: null,
            errorUpdateCount: 0,
            errorUpdatedAt: 0,
            fetchFailureCount: 0,
            fetchFailureReason: null,
            fetchMeta: null,
            isInvalidated: false,
            status: 'success',
            fetchStatus: 'idle',
          },
        },
      ],
    },
  };
}

describe('createSQLiteQueryPersister', () => {
  const runAsync = vi.fn();
  const getFirstAsync = vi.fn();
  const execAsync = vi.fn();

  beforeEach(() => {
    runAsync.mockReset();
    getFirstAsync.mockReset();
    execAsync.mockReset();
  });

  it('persists, restores and removes the serialized cache', async () => {
    const snapshot = createClientSnapshot({ email: 'cliente@loopin.test' });
    const persister = createSQLiteQueryPersister(async () => ({
      execAsync,
      runAsync,
      getFirstAsync,
    }));

    await persister.persistClient(snapshot);

    expect(runAsync).toHaveBeenCalledWith(
      expect.stringContaining('INSERT OR REPLACE'),
      'react-query',
      expect.stringContaining('cliente@loopin.test'),
      expect.any(Number)
    );

    getFirstAsync.mockResolvedValueOnce({
      value: JSON.stringify(snapshot),
    });

    await expect(persister.restoreClient()).resolves.toEqual(snapshot);

    await persister.removeClient();
    expect(runAsync).toHaveBeenLastCalledWith(
      expect.stringContaining('DELETE FROM'),
      'react-query'
    );
  });

  it('does not persist serialized bearer tokens', async () => {
    const persister = createSQLiteQueryPersister(async () => ({
      execAsync,
      runAsync,
      getFirstAsync,
    }));

    await persister.persistClient(
      createClientSnapshot({ authorization: 'Bearer abc.def.ghi' })
    );

    expect(runAsync).not.toHaveBeenCalled();
  });

  it('removes broken persisted JSON', async () => {
    const persister = createSQLiteQueryPersister(async () => ({
      execAsync,
      runAsync,
      getFirstAsync,
    }));

    getFirstAsync.mockResolvedValueOnce({ value: '{broken-json' });

    await expect(persister.restoreClient()).resolves.toBeUndefined();
    expect(runAsync).toHaveBeenCalledWith(
      expect.stringContaining('DELETE FROM'),
      'react-query'
    );
  });
});
