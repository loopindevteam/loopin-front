const nextJest = require("next/jest");

const createJestConfig = nextJest({
  // Ruta a tu app Next.js para cargar next.config.js y archivos .env
  dir: "./",
});

// Configuración personalizada de Jest
const customJestConfig = {
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  testEnvironment: "jest-environment-jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    // Paquetes compartidos con mobile: los tests usan el código fuente.
    "^@loopin/api-contracts$": "<rootDir>/packages/api-contracts/src/index.ts",
    "^@loopin/auth-core$": "<rootDir>/packages/auth-core/src/index.ts",
  },
  testPathIgnorePatterns: [
    "<rootDir>/.next/",
    "<rootDir>/node_modules/",
    "<rootDir>/mobile/", // tiene su propio runner (vitest)
    "<rootDir>/e2e/", // specs de Playwright, corren con `test:e2e`
  ],
  collectCoverageFrom: ["src/**/*.{js,jsx,ts,tsx}", "!src/**/*.d.ts"],
};

module.exports = createJestConfig(customJestConfig);
