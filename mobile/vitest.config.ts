// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-07).
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: [
      'src/**/*.test.ts',
      '../packages/api-client/src/**/*.test.ts',
      '../packages/auth-core/src/**/*.test.ts',
    ],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@loopin/api-client': path.resolve(__dirname, '../packages/api-client/src/index.ts'),
      '@loopin/api-contracts': path.resolve(
        __dirname,
        '../packages/api-contracts/src/index.ts'
      ),
      '@loopin/app-constants': path.resolve(
        __dirname,
        '../packages/app-constants/src/index.ts'
      ),
      '@loopin/auth-core': path.resolve(__dirname, '../packages/auth-core/src/index.ts'),
      '@joapozzo/design-tokens': path.resolve(
        __dirname,
        '../packages/design-tokens/src/index.ts'
      ),
      '@loopin/query-core': path.resolve(__dirname, '../packages/query-core/src/index.ts'),
      'expo-sqlite': path.resolve(__dirname, 'src/test/mocks/expoSqlite.ts'),
      '@react-native-community/netinfo': path.resolve(
        __dirname,
        'src/test/mocks/netInfo.ts'
      ),
    },
  },
});
