import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const eslintConfig = [
  ...coreWebVitals,
  ...typescript,
  {
    ignores: ['.next/**', 'node_modules/**', 'coverage/**', 'playwright-report/**', 'test-results/**', '.frugal-fable/**', '.remember/**', '.claude/**']
  },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { ignoreRestSiblings: true, argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-restricted-imports': ['error', {
        paths: [{
          name: 'ai',
          message: "Import from '@/server/ai' instead of calling the AI SDK directly so budget, fallback, and drill seams are enforced.",
        }],
        patterns: [{
          group: ['@ai-sdk/*'],
          message: "Import from '@/server/ai' instead of calling provider SDKs directly so budget, fallback, and drill seams are enforced.",
        }],
      }],
    }
  },
  {
    files: ['src/server/ai.ts'],
    rules: {
      'no-restricted-imports': 'off',
    }
  }
];

export default eslintConfig;
