import js from "@eslint/js";
import ts from "typescript-eslint";
export default [
  {
    ignores: [
      ".npm-cache/**",
      ".browsers/**",
      "dist/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
];
