import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([".next/**", "dist/**", "output/**", "tmp/**", "next-env.d.ts"]),
  {
    // Preserve the original TMDB image dimensions and layout during migration.
    rules: { "@next/next/no-img-element": "off" },
  },
]);
