import js from '@eslint/js'
import globals from 'globals'
import importPlugin from 'eslint-plugin-import'

export default [
  {
    ignores: ['node_modules/**', 'coverage/**'],
  },
  js.configs.recommended,
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.nodeBuiltin,
      },
    },
    plugins: {
      import: importPlugin,
    },
    settings: {
      'import/resolver': {
        alias: {
          map: [
            ['#config', './src/config/index.js'],
            ['#core', './src/core'],
            ['#infra', './src/infra'],
            ['#modules', './src/modules'],
            ['#utils', './src/utils'],
          ],
          extensions: ['.js', '.json'],
        },
        node: {
          extensions: ['.js', '.json'],
        },
      },
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'import/no-unresolved': [
        'error',
        {
          commonjs: true,
          caseSensitive: true,
          ignore: ['^@aws-sdk/client-s3$'],
        },
      ],
    },
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.node,
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        vi: 'readonly',
      },
    },
  },
]
