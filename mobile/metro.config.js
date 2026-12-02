const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const packagesRoot = path.resolve(projectRoot, '../packages');

const config = getDefaultConfig(projectRoot);

// Shared TS packages live outside mobile/; Metro must watch them.
config.watchFolders = [...(config.watchFolders ?? []), packagesRoot];

const loopinSource = {
  '@loopin/api-client': path.resolve(packagesRoot, 'api-client/src/index.ts'),
  '@loopin/api-contracts': path.resolve(packagesRoot, 'api-contracts/src/index.ts'),
  '@loopin/app-constants': path.resolve(packagesRoot, 'app-constants/src/index.ts'),
  '@loopin/auth-core': path.resolve(packagesRoot, 'auth-core/src/index.ts'),
  '@joapozzo/design-tokens': path.resolve(packagesRoot, 'design-tokens/src/index.ts'),
  '@loopin/query-core': path.resolve(packagesRoot, 'query-core/src/index.ts'),
};

const reactModulePattern = /^(react(-native)?(\/.*)?)$/;

function resolveFromMobile(moduleName) {
  try {
    return require.resolve(moduleName, { paths: [projectRoot] });
  } catch {
    return null;
  }
}

const defaultResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const mapped = loopinSource[moduleName];
  if (mapped) {
    return { filePath: mapped, type: 'sourceFile' };
  }

  // pnpm monorepo: web root installs react@19.2.x; mobile must stay on react@19.0.0.
  if (reactModulePattern.test(moduleName)) {
    const filePath = resolveFromMobile(moduleName);
    if (filePath) {
      return { filePath, type: 'sourceFile' };
    }
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
