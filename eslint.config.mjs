import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // Toasts go through src/lib/notify.ts (docs/design-system.md, Feedback).
    files: ["**/*.{ts,tsx}"],
    ignores: ["src/components/ui/sonner.tsx", "src/lib/notify.ts", "src/lib/notify.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "sonner",
              message: "Use notify from @/lib/notify instead of importing sonner directly.",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
