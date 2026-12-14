import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import nodePlugin from "eslint-plugin-n";

export default defineConfig([
	{ ignores: ["node_modules/", "data/", "coverage/", "dist/"] },

	js.configs.recommended,

	{
		files: ["**/*.js"],
		plugins: { n: nodePlugin },
		languageOptions: {
			ecmaVersion: "latest",
			sourceType: "module",
			globals: globals.node,
		},
		rules: {
			"no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
			"no-use-before-define": ["error", { functions: false, classes: true, variables: true }],
			"n/no-missing-import": "error",
			"n/file-extension-in-import": ["error", "always"],
			eqeqeq: ["error", "always"],
			"prefer-const": "error",
			"no-var": "error",
		},
	},

	eslintConfigPrettier,
]);
