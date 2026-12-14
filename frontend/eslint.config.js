import js from "@eslint/js";
import globals from "globals";
import pluginVue from "eslint-plugin-vue";
import { defineConfig } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier/flat";

export default defineConfig([
	{ ignores: ["node_modules/", "dist/", "coverage/", "public/"] },

	js.configs.recommended,
	...pluginVue.configs["flat/recommended"],

	{
		files: ["**/*.{js,vue}"],
		languageOptions: {
			ecmaVersion: "latest",
			sourceType: "module",
			globals: globals.browser,
		},
		rules: {
			"no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
			"no-use-before-define": ["error", { functions: false, classes: true, variables: true }],
			eqeqeq: ["error", "always"],
			"prefer-const": "error",
			"no-var": "error",
			"no-console": ["warn", { allow: ["warn", "error"] }],

			"vue/multi-word-component-names": ["error", { ignores: ["App", "Home", "Login"] }],
			"vue/no-undef-components": ["error", { ignorePatterns: ["RouterLink", "RouterView"] }],
			"vue/require-explicit-emits": "error",
			"vue/no-v-html": "warn",
		},
	},

	eslintConfigPrettier,
]);
