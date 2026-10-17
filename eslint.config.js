import js from '@eslint/js';
import pluginQuery from '@tanstack/eslint-plugin-query';
import prettier from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Folder architecture (see CLAUDE.md). Each folder is an element; imports between them are policed. */
const architecture = {
  plugins: { boundaries },
  settings: {
    'import/resolver': {
      typescript: {
        project: ['tsconfig.app.json', 'tsconfig.node.json'],
        noWarnOnMultipleProjects: true,
      },
    },
    'boundaries/include': ['src/**/*', 'mocks/**/*', 'tests/**/*'],
    'boundaries/elements': [
      { type: 'app', pattern: 'src/app' },
      { type: 'feature', pattern: 'src/features/*', capture: ['feature'] },
      { type: 'shared', pattern: 'src/shared/*', capture: ['module'] },
      { type: 'styles', pattern: 'src/styles' },
      { type: 'mocks', pattern: 'mocks' },
      { type: 'tests', pattern: 'tests' },
    ],
  },
  rules: {
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        message: 'This import crosses a folder boundary the architecture forbids (see CLAUDE.md).',
        policies: [
          { allow: { to: { module: { origin: ['external', 'core'] } } } },
          {
            from: { element: { type: 'app' } },
            allow: { to: { element: { types: { anyOf: ['feature', 'shared'] } } } },
          },
          {
            from: { element: { type: 'feature' } },
            allow: { to: { element: { types: { anyOf: ['feature', 'shared'] } } } },
          },
          { from: { element: { type: 'shared' } }, allow: { to: { element: { type: 'shared' } } } },
          { from: { element: { type: 'mocks' } }, allow: { to: { element: { type: 'shared' } } } },
          {
            from: { element: { type: 'tests' } },
            allow: { to: { element: { types: { anyOf: ['shared', 'mocks'] } } } },
          },
          // Unit tests sit next to the code and may use the shared test helpers and mocks.
          {
            from: { file: { path: '**/*.test.{ts,tsx}' } },
            allow: { to: { element: { types: { anyOf: ['tests', 'mocks'] } } } },
          },
          // Features and the design system are used through their public index.ts only…
          {
            disallow: { to: { file: { path: 'src/features/*/{*/**,!(index).{ts,tsx}}' } } },
            message: 'Import another feature through its index.ts only.',
          },
          {
            disallow: { to: { file: { path: 'src/shared/ui/{*/**,!(index).{ts,tsx}}' } } },
            message: 'Import the design system from @/shared/ui only.',
          },
          // …while files inside one element import each other freely. Last, so it wins.
          { allow: { dependency: { relationship: { to: 'internal' } } } },
        ],
      },
    ],
  },
};

export default defineConfig([
  globalIgnores([
    'dist',
    'coverage',
    'test-results',
    'playwright-report',
    'public/mockServiceWorker.js',
    'src/shared/api/schema.d.ts',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat['recommended-latest'],
      jsxA11y.flatConfigs.recommended,
      pluginQuery.configs['flat/recommended'],
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      // React Router redirects by throwing a Response: `throw redirect('/fr')`.
      '@typescript-eslint/only-throw-error': [
        'error',
        { allow: [{ from: 'lib', name: 'Response' }] },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExportDefaultDeclaration',
          message: 'Use named exports.',
        },
        {
          selector:
            'Literal[value=/#[0-9a-fA-F]{6}\\b/], TemplateElement[value.raw=/#[0-9a-fA-F]{6}\\b/]',
          message: 'Use a brand token from styles/globals.css instead of a hex colour.',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'radix-ui', message: 'Use the wrapped components from @/shared/ui.' }],
          patterns: [
            { group: ['../../**'], message: 'Use the @/ alias instead of climbing folders.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    extends: [reactRefresh.configs.vite],
    rules: {
      'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    // The design system is where Radix is wrapped.
    files: ['src/shared/ui/**'],
    rules: { 'no-restricted-imports': 'off' },
  },
  { files: ['src/**', 'mocks/**', 'tests/**'], ignores: ['tests/e2e/**'], ...architecture },
  {
    files: ['*.config.{js,ts}', 'scripts/**', 'tests/e2e/**'],
    languageOptions: { globals: globals.node },
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    files: ['**/*.{js,mjs}'],
    extends: [js.configs.recommended, tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
  prettier,
]);
