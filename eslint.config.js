import js from "@eslint/js";
import unusedImports from "eslint-plugin-unused-imports";

// NOTA [GARIMPO SHOP]: o projeto usa TypeScript 7, ainda sem suporte no
// typescript-eslint (verificado 2026-12-12); por isso o lint nao parseia
// .ts/.tsx. Config mantida valida para JS ate o parser suportar TS 7.
// typecheck (tsc), test (vitest) e build (vite) sao os gates atuais.
export default [
  js.configs.recommended,
  {
    files: ["src/**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { window: "readonly", document: "readonly", console: "readonly" },
    },
    plugins: { "unused-imports": unusedImports },
    rules: {
      "no-unused-vars": "off",
      "unused-imports/no-unused-imports": "warn",
      "unused-imports/no-unused-vars": ["warn", { vars: "all", args: "after-used", ignoreRestSiblings: true }],
    },
  },
];
