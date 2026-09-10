// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([globalIgnores(['dist', 'dist-package', 'dist-verify', 'storybook-static', 'DrydockKit/.build', 'scripts/verify/out']), {
  files: ['**/*.{ts,tsx}'],
  extends: [
    js.configs.recommended,
    tseslint.configs.recommended,
    reactHooks.configs.flat.recommended,
    reactRefresh.configs.vite,
  ],
  languageOptions: {
    ecmaVersion: 2020,
    globals: globals.browser,
  },
  rules: {
    // Component files export their cva style objects (Button → IconButton, ToolTab → SideNav reuse them).
    // Fast refresh falls back to a module reload for those files, which is fine here.
    'react-refresh/only-export-components': 'off',
  },
}, ...storybook.configs["flat/recommended"]])
