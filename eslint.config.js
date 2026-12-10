// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import drydock from './src/eslint/index.js'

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
    // Component files export their cva style objects (Button → IconButton, PillTab → SideNav reuse them).
    // Fast refresh falls back to a module reload for those files, which is fine here.
    'react-refresh/only-export-components': 'off',
  },
}, {
  // The house rules, from the plugin the package ships (src/eslint). Drydock eats its own cooking: if a rule is noisy
  // here it would be noisy in someone else's project, and the answer is to fix the code or narrow the rule, never to
  // turn it off. What is exempt: stories and the Foundation stories exhibit the raw scales on purpose, and CJLights
  // and the page heroes are drawings — their numbers are coordinates in a picture, not rhythm in a layout.
  ...drydock.configs.recommended,
  files: ['src/**/*.{ts,tsx}'],
  ignores: ['**/*.stories.tsx', 'src/FoundationStories/**', 'src/Components/Brand/CJLights/**', 'src/site/graphics/**'],
  rules: {
    ...drydock.configs.recommended.rules,
    // Numbers that have to equal another number, so a token would be the wrong tool: the content column's scroll
    // gutter and its cancelling margin, the tab bar's overlap of the hero, the logo's overlap of the title, the
    // AnimatedHeight inset that keeps a focus ring from being clipped, and the main column's clearance past the
    // 290px side nav. Each is commented where it is written.
    'drydock/no-raw-values': ['error', {allow: ['p-[48px]', '-m-[48px]', '-mb-[36px]', 'mb-[-36px]', '-m-[6px]', 'lg:pl-[328px]', 'lg:pl-[312px]']}],
    // The Builder's "?" glyph in a 16px help circle: iconography, and the smallest body style is brand-dependent.
    'drydock/use-text-styles': ['error', {allow: ['text-[10px]']}],
  },
}, ...storybook.configs["flat/recommended"]])
