import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const frogInternals = {
  group: ["@niloodev/frog-ui/dist/**"],
  message: "Import frog-ui from the package entries only. See docs/DESIGN.md.",
};

const forbidLayers = (layers, message) => ({
  "no-restricted-imports": [
    "error",
    {
      patterns: [
        {
          group: layers.flatMap((layer) => [
            `@/${layer}`,
            `@/${layer}/**`,
            `**/../${layer}`,
            `**/../${layer}/**`,
          ]),
          message,
        },
        frogInternals,
      ],
    },
  ],
});

const frogClassMessage =
  "frog-* classes are internal to frog-ui: use its components and props. See docs/DESIGN.md.";
const frogClass = "/(^|\\s)frog-(?!root(\\s|$))/";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  {
    files: ["src/**/*.tsx"],
    ignores: ["src/**/*.test.tsx"],
    rules: {
      "react/jsx-no-literals": [
        "error",
        {
          noStrings: true,
          ignoreProps: true,
          allowedStrings: [
            ":",
            ">",
            "·",
            "/",
            "/ ",
            "-",
            "%",
            "#",
            "@",
            "+",
            "?",
            "_",
            "ok",
            "vee",
            "VEE",
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [frogInternals] }],
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=${frogClass}]`, message: frogClassMessage },
        {
          selector: `TemplateElement[value.raw=${frogClass}]`,
          message: frogClassMessage,
        },
      ],
    },
  },
  {
    files: ["src/core/**/*.{ts,tsx}"],
    ignores: ["src/core/providers/**"],
    rules: forbidLayers(
      ["modules", "app"],
      "core cannot depend on modules or app. See docs/ARCH.md.",
    ),
  },
  {
    files: ["src/core/providers/**/*.{ts,tsx}"],
    rules: forbidLayers(
      ["app"],
      "core/providers can only compose modules. See docs/ARCH.md.",
    ),
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: forbidLayers(
      ["core", "modules", "app"],
      "shared is a leaf layer. See docs/ARCH.md.",
    ),
  },
  {
    files: ["src/modules/**/*.{ts,tsx}"],
    rules: forbidLayers(
      ["app", "core/services"],
      "modules cannot depend on app nor skip the controllers. See docs/ARCH.md.",
    ),
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
