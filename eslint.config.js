import js from "@eslint/js";
import noSecrets from "eslint-plugin-no-secrets";
import security from "eslint-plugin-security";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["coverage/**", "dist/**", "node_modules/**", "fixtures/**", "eslint.config.js"] },
  js.configs.recommended,
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      globals: {
        AbortSignal: "readonly",
        Buffer: "readonly",
        fetch: "readonly",
        process: "readonly",
        TextDecoder: "readonly",
        Uint8Array: "readonly",
      },
    },
    plugins: { security },
    rules: { ...security.configs.recommended.rules, "security/detect-non-literal-fs-filename": "off" },
  },
  {
    files: ["report/**/*.js"],
    languageOptions: {
      globals: {
        document: "readonly",
        FileReader: "readonly",
        URL: "readonly",
        window: "readonly",
      },
    },
  },
  ...tseslint.configs.strictTypeChecked.map((config) => ({ ...config, files: ["**/*.ts"] })),
  ...tseslint.configs.stylisticTypeChecked.map((config) => ({ ...config, files: ["**/*.ts"] })),
  {
    files: ["**/*.ts"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      security,
      "no-secrets": noSecrets,
    },
    rules: {
      ...security.configs.recommended.rules,
      // Dynamic repository paths are protected by containment checks and adversarial tests.
      "security/detect-non-literal-fs-filename": "off",
      "no-secrets/no-secrets": ["error", { tolerance: 4.5 }],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-confusing-void-expression": "off",
      "@typescript-eslint/no-magic-numbers": "off",
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
);
