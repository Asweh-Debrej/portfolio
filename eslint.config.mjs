import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  {
    ignores: [
      "out/",
      ".next/",
      "node_modules/",
      "coverage/",
      "next-env.d.ts",
      "lib/*.generated.ts",
      "components/panes/bodies.generated.tsx",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "react/no-unescaped-entities": "off",
      // Every page is its own document; see "Navigation" in docs/architecture.md.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];

export default config;
