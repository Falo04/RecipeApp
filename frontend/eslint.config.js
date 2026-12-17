import tseslint from "typescript-eslint";
import pluginReact from "eslint-plugin-react";
import { defineConfig } from "eslint/config";
import jsdoc from "eslint-plugin-jsdoc";

export default defineConfig([
    tseslint.configs.recommended,
    pluginReact.configs.flat.recommended,
    jsdoc.configs["flat/recommended-typescript"],
    {
        ignores: ["src/api/generated/**", "src/components/ui/**", "eslint.config.js", "src/index.css"],
    },
    {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: { project: ["./tsconfig.json"] },
        },
        plugins: { jsdoc },
        settings: { react: { version: "19" } },
        rules: {
            "no-console": ["warn", { allow: ["info", "warn", "error"] }],
            "no-alert": "warn",
            "no-restricted-imports": [
                "error",
                {
                    patterns: [
                        {
                            group: [
                                "**/ui/dialog*",
                                "**/ui/alert-dialog*",
                                "**/ui/sheet*",
                                "**/ui/drawer*",
                                "**/responsive-dialog*",
                                "**/components/dialogs/*",
                                "@base-ui/react/dialog",
                                "@base-ui/react/alert-dialog",
                                "vaul",
                            ],
                            message: "No dialogs: open the flow inline or as its own page.",
                        },
                    ],
                },
            ],

            // TypeScript
            "@typescript-eslint/no-empty-interface": "warn",

            // React
            "react/jsx-uses-react": "off",
            "react/react-in-jsx-scope": "off",
            "react/prop-types": "off",

            // jsdoc
            "jsdoc/check-alignment": "warn",
            "jsdoc/check-indentation": "warn",
            "jsdoc/require-returns": "off",
            "jsdoc/require-param": "off",
            "jsdoc/tag-lines": ["warn", "any", { startLines: 1 }],
        },
    },
    {
        files: [
            "src/components/dialogs/*.tsx",
            "src/components/recipe-table.tsx",
            "src/routes/_app/app/recipes/$recipeId/_recipes/index.tsx",
            "src/routes/_app/app/tags/$tagId/_tag/index.tsx",
            "src/routes/_app/app/tags/index.tsx",
        ],
        rules: { "no-restricted-imports": "off" },
    },
]);
