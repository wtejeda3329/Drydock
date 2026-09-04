# Drydock Design System

A multi-brand, token-driven design system. Figma tokens are normalized into `tokens/`,
then `build.mjs` generates the web output and `generate-drydock-swift.mjs` generates the
native output:

```
figma-export/ → normalize.mjs → tokens/ ─┬─ build.mjs                 → generated/drydock.css + tailwind.theme.css + tailwind.preset.js  (web)
                                          └─ generate-drydock-swift.mjs → DrydockKit/ (Swift)                                                (native)
                                             (both resolve through drydock-tokens.mjs, so they can never disagree)
```

`tokens/` is fully derived from the Figma export — edit variables in Figma, re-export, then run
`node normalize.mjs && node build.mjs && node generate-drydock-swift.mjs --verify`.

- **Web:** React 19 + Tailwind v4 + Storybook. See `CLAUDE.md` for the token pipeline and component conventions.
- **Native:** [`DrydockKit/`](DrydockKit/README.md) — SwiftUI port of the tokens with verified 2460/2460 parity to the CSS. Run `node generate-drydock-swift.mjs --verify` after token changes.

Brands: CombJelly, Lyfeboat, Swaytide, Drydock, DeadByte, DD-Mono-Sharp. Themes: light, dark. Density: tight, normal, loose.

---

## React + TypeScript + Vite (template notes)

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
