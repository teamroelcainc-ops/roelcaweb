import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  // functions/ y worker/ son el servidor (JavaScript de Cloudflare): no se revisan con las reglas del sitio.
  { ignores: ['dist', 'dist-prerender', 'test-results', 'playwright-report', 'node_modules', 'functions', 'worker'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  jsxA11y.flatConfigs.recommended,
  reactHooks.configs.flat.recommended,
  { files: ['scripts/**/*.mjs'], languageOptions: { globals: globals.node } },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      'no-console': 'error',
      // Una feature no importa de otra feature: lo compartido vive en shared/.
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['**/features/*/*'], message: 'Importa una feature solo por su index.ts; lo compartido va en shared/.' }] },
      ],
    },
  },
  // Al final: apaga las reglas de ESLint que chocan con el formato de Prettier.
  prettier,
);
