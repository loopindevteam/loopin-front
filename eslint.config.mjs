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
      // es exactamente el hex/px suelto que el sistema prohíbe. La línea de
      // base original (114 apariciones) está en MIGRATION_BASELINE.md del repo
      // loopin-design-system; se migró completa el 09/11/2026 y desde ahí la
      // regla es "error" y cubre también los template strings.
      // Criterio de la migración: texto de 9-11px pasa a text-xs (la escala
      // empieza en 12px); medidas de layout a la escala de --spacing de
      // Tailwind (base 4px: min-w-35 = 140px); hex al token o paleta más
      // cercano. Un valor sin equivalente (brillos de más de 64px, colores
      // de marca de terceros) va con eslint-disable-next-line y el motivo.
      "no-restricted-syntax": [
        "error",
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
        {
          selector: "TemplateElement[value.raw=/\\[#[0-9a-fA-F]{3,8}\\]/]",
          message:
            "Color hex suelto en un valor arbitrario de Tailwind. Usá un token semántico de @loopin/design-tokens (ver loopin-design-system/DESIGN.md §4.2).",
        },
        {
          selector: "TemplateElement[value.raw=/\\[[0-9]+px\\]/]",
          message:
            "Valor de spacing/tamaño arbitrario en px. Usá la escala de --lp-space-* / --lp-radius-* (ver loopin-design-system/DESIGN.md §7.1).",
        },
      ],
    },
  },
];

export default eslintConfig;
