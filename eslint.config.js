import js from '@eslint/js';
import globals from 'globals';
import importPlugin from 'eslint-plugin-import';

export default [
  { ignores: ['dist/**', 'node_modules/**', 'public/**', 'scenes/**', 'components/**', 'index.js'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: globals.browser },
  },
  {
    files: ['tests/**/*.{js,mjs}', '*.js', '*.config.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: globals.node },
  },
  {
    plugins: { import: importPlugin },
    rules: {
      // caseSensitive: en macOS el disco no distingue mayusculas; en Linux (CI) si.
      'import/no-unresolved': ['error', { caseSensitive: true, commonjs: false, ignore: ['^vite$'] }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
];
