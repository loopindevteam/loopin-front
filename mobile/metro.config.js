const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const packagesRoot = path.resolve(projectRoot, '../packages');

const config = getDefaultConfig(projectRoot);

// Los packages viven fuera de mobile/; Metro tiene que poder leerlos.
config.watchFolders = [...(config.watchFolders ?? []), packagesRoot];

const loopinSource = {
  '@loopin/api-client': path.resolve(packagesRoot, 'api-client/src/index.ts'),
  '@loopin/api-contracts': path.resolve(packagesRoot, 'api-contracts/src/index.ts'),
  '@loopin/app-constants': path.resolve(packagesRoot, 'app-constants/src/index.ts'),
  '@loopin/auth-core': path.resolve(packagesRoot, 'auth-core/src/index.ts'),
  '@loopin/design-tokens': path.resolve(packagesRoot, 'design-tokens/src/index.ts'),
  '@loopin/query-core': path.resolve(packagesRoot, 'query-core/src/index.ts'),
};

const defaultResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const mapped = loopinSource[moduleName];
  if (mapped) {
    return { filePath: mapped, type: 'sourceFile' };
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
