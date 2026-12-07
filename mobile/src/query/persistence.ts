import type { Query, QueryClient, QueryKey } from '@tanstack/react-query';
import {
  persistQueryClientRestore,
  type PersistedClient,
  type Persister,
} from '@tanstack/react-query-persist-client';
import * as SQLite from 'expo-sqlite';
import { queryClient } from './client';

export const MOBILE_QUERY_CACHE_BUSTER = 'loopin-mobile-cache-v1';
export const MOBILE_QUERY_CACHE_MAX_AGE = 1000 * 60 * 60 * 24;

const DATABASE_NAME = 'loopin_mobile_query_cache.db';
const TABLE_NAME = 'query_cache';
const CACHE_KEY = 'react-query';

type CacheRow = {
  value: string;
};

type QueryCacheDatabase = Pick<
  SQLite.SQLiteDatabase,
  'execAsync' | 'runAsync' | 'getFirstAsync'
>;

let databasePromise: Promise<QueryCacheDatabase> | null = null;

async function getDatabase() {
  databasePromise ??= SQLite.openDatabaseAsync(DATABASE_NAME).then(async (db) => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);

    return db;
  });

  return databasePromise;
}

export function createSQLiteQueryPersister(
  getDatabaseImpl: () => Promise<QueryCacheDatabase> = getDatabase
): Persister {
  return {
    async persistClient(client: PersistedClient) {
      const serialized = JSON.stringify(client);

      if (containsSensitiveToken(serialized)) {
        return;
      }

      const db = await getDatabaseImpl();
      await db.runAsync(
        `INSERT OR REPLACE INTO ${TABLE_NAME} (key, value, updated_at)
         VALUES (?, ?, ?);`,
        CACHE_KEY,
        serialized,
        Date.now()
      );
    },
    async restoreClient() {
      const db = await getDatabaseImpl();
      const row = await db.getFirstAsync<CacheRow>(
        `SELECT value FROM ${TABLE_NAME} WHERE key = ? LIMIT 1;`,
        CACHE_KEY
      );

      if (!row?.value) return undefined;

      try {
        return JSON.parse(row.value) as PersistedClient;
      } catch {
        await this.removeClient();
        return undefined;
      }
    },
    async removeClient() {
      const db = await getDatabaseImpl();
      await db.runAsync(`DELETE FROM ${TABLE_NAME} WHERE key = ?;`, CACHE_KEY);
    },
  };
}

export const mobileQueryPersister = createSQLiteQueryPersister();

export const mobilePersistOptions = {
  persister: mobileQueryPersister,
  maxAge: MOBILE_QUERY_CACHE_MAX_AGE,
  buster: MOBILE_QUERY_CACHE_BUSTER,
  dehydrateOptions: {
    shouldDehydrateQuery: shouldPersistMobileQuery,
    shouldDehydrateMutation: () => false,
  },
} as const;

export function hydrateMobileQueryCache(targetQueryClient: QueryClient = queryClient) {
  return persistQueryClientRestore({
    queryClient: targetQueryClient,
    ...mobilePersistOptions,
  });
}

function shouldPersistMobileQuery(query: Query<unknown, Error, unknown, QueryKey>) {
  return query.state.status === 'success' && isPersistableMobileQueryKey(query.queryKey);
}

function isPersistableMobileQueryKey(queryKey: QueryKey) {
  const [platform, domain, scope] = queryKey;

  if (platform !== 'mobile') return false;
  if (domain === 'auth' && scope === 'profile') return true;
  if (domain === 'cliente') return true;
  if (domain === 'commerce') return true;
  if (domain === 'lookups') return true;

  return false;
}

function containsSensitiveToken(serialized: string) {
  return /firebase_id_token|authorization|bearer\s+[a-z0-9._-]+/i.test(serialized);
}
