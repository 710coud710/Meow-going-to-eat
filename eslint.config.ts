import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'
import pluginSvelte from 'eslint-plugin-svelte'
import pluginVitest from '@vitest/eslint-plugin'
import pluginOxlint from 'eslint-plugin-oxlint'
import skipFormatting from 'eslint-config-prettier/flat'

export default defineConfig(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{svelte,ts,mts}'],
  },

  globalIgnores(['**/dist/**', '**/coverage/**']),

  tseslint.configs.recommended,
  pluginSvelte.configs.recommended,

  {
    name: 'app/svelte-typescript',
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.svelte'] },
    },
  },

  {
    name: 'app/engine-stays-framework-free',
    files: ['src/engine/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'svelte',
                'svelte/*',
                '**/state/*',
                '**/components/*',
                '**/views/*',
                '*.svelte',
              ],
              message: 'Engine không phụ thuộc giao diện. Xem specs/constitution.md, mục 3.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        ...['setTimeout', 'setInterval', 'localStorage'].map((name) => ({
          name,
          message: 'Engine đếm bằng số bước. Xem specs/constitution.md, mục 1.',
        })),
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.property.name='now'][callee.object.name=/^(Date|performance)$/]",
          message: 'Chỉ GameLoop được đọc đồng hồ. Xem specs/constitution.md, mục 1.',
        },
      ],
    },
  },
  {
    name: 'app/game-loop-reads-the-clock',
    files: ['src/engine/GameLoop.ts', 'src/engine/__tests__/**'],
    rules: { 'no-restricted-syntax': 'off' },
  },

  {
    ...pluginVitest.configs.recommended,
    files: ['src/**/__tests__/*'],
  },

  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),

  skipFormatting,
  pluginSvelte.configs.prettier,
)
