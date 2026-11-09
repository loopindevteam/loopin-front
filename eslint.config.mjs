import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      // Guardrail de design system (loopin-design-system/DESIGN.md §4.2,
      // §20.5, §23): un valor arbitrario de Tailwind ([#7B61FF], [13px])
      // es exactamente el hex/px suelto que el sistema prohíbe. Al 09/11/2026
      // hay 130 apariciones preexistentes (la línea de base original, de 114,
      // está en MIGRATION_BASELINE.md del repo loopin-design-system), por eso
      // queda en "warn" con un ratchet en --max-warnings (130, todos de esta
      // regla) en vez de "error": bloquear ya mismo rompería el lint en
      // archivos que nadie está tocando. El objetivo es que el conteo baje a
      // medida que se migra — bajar el número del ratchet en package.json cada
      // vez que se arregla un lote, nunca subirlo.
      "no-restricted-syntax": [
        "warn",
        {
          selector: "Literal[value=/\\[#[0-9a-fA-F]{3,8}\\]/]",
          message:
            "Color hex suelto en un valor arbitrario de Tailwind. Usá un token semántico de @loopin/design-tokens (ver loopin-design-system/DESIGN.md §4.2).",
        },
        {
          selector: "Literal[value=/\\[[0-9]+px\\]/]",
          message:
            "Valor de spacing/tamaño arbitrario en px. Usá la escala de --lp-space-* / --lp-radius-* (ver loopin-design-system/DESIGN.md §7.1).",
        },
      ],
    },
  },
];

export default eslintConfig;
