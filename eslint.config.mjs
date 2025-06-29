import js from '@eslint/js';
import { createRequire } from 'module';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

const require = createRequire(import.meta.url);
const globals = require('globals');

export default tseslint.config(
  {
    ignores: [
      'dist',
      '**/*test.*',
      '**/*.spec.*',
      'src/services/aiAnalysis.ts',
      'src/services/analysisOrchestrator.ts',
      'src/services/browserCodeQualityAnalyzer.ts'
    ]
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  }
);