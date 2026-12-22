# Drydock Design System

![Drydock: Build Apps that Stand Out](public/og.png)

Drydock is a design system that supports any brand you could imagine, thanks to a token pipeline that goes from Figma variables all the way to React and Tailwind v4. One codebase carries six brands, light and dark themes, and three densities, so a new brand is a set of choices on top of the system, not a fork of it.

It's built to be read by people and by the AI models that build with them. Every install ships an agent skill, a `drydock.json` index of every token and component, and a usage guide for each component, so Claude Code, Cursor, or Codex reads the actual tokens and components instead of guessing at them.

- Site: <https://drydock.design>
- Component reference (Storybook): <https://drydock.design/storybook/>
- Usage guides, one page per component: <https://drydock.design/docs>
- Package: `npm install drydock-design-system` (see [docs/DRYDOCK-INSTALL.md](docs/DRYDOCK-INSTALL.md), the package README)
- The agent skill in Claude Code: `/plugin marketplace add wtejeda3329/Drydock`, then `/plugin install drydock-design-system@drydock` (it ships in the package too: `skills/drydock-design-system/SKILL.md`)
- The agent skill in Cursor, Codex, and other agents: `npx skills add wtejeda3329/Drydock`
- License: MIT, copyright Will Tejeda. Keep the notice with every copy.

## Using Drydock in a Project

```sh
npm install drydock-design-system react@19 react-dom@19 @base-ui/react @phosphor-icons/react
npm install -D tailwindcss @tailwindcss/vite
```

```css
/* your main CSS */
@import "drydock-design-system/drydock.css";
```

```html
<html data-brand="drydock" data-theme="dark" data-density="normal">
```

```tsx
import {Button} from 'drydock-design-system'
```

The install guide covers the compiled stylesheet for projects without Tailwind, the brands and their fonts, the tokens, the Tailwind v3 preset and the agent skill (`skills/drydock-design-system/SKILL.md`).

## Working on Drydock

```sh
node scripts/deploy-check.mjs --before-install   # the lockfile, npm's own scripts and config, checked before npm runs
npm ci --ignore-scripts  # installs exactly what package-lock.json names, running none of its install scripts
npm run dev              # the site on :5173
npm run storybook        # the component reference on :6006
npm run lint
npm run verify           # builds Storybook and runs the Playwright sweeps (scripts/verify/)
```

### Fonts

The open-license faces (IBM Plex Sans, Open Sans, Raleway, Space Grotesk, Oxanium, Alice, and IBM 3270) are in `src/Assets/Fonts/` and ship in the package. The commercial ones (Refrigerator Deluxe, Paris Script, Hamilton Script, Charlotte, Snowbell, Futura, and Excon) are licensed, so they aren't in this repository and never ship in the package. Each brand that uses one falls back to the next face in its stack.

- `npm run dev`, `npm run storybook`, and `npm run build:package` work without them.
- `npm run build:site` stops and names the missing files. `DRYDOCK_ALLOW_MISSING_FONTS=1 npm run build:site` builds with the fallbacks.
- With licenses of your own, put the files at the paths `src/styles/fonts-commercial.css` names. `.gitignore` keeps them out of git.
- DrydockKit bundles only the open faces too. An app registers its own licensed copies, or those brands render in the system font (iOS and macOS include Futura).

### Tokens

Tokens are exported from Figma and never edited by hand:

```
figma-export/ → node normalize.mjs → tokens/ ─┬─ node build.mjs                  → generated/drydock.css, tailwind.theme.css, tailwind.preset.js
                                               └─ node generate-drydock-swift.mjs → DrydockKit/Sources/DrydockKit/Generated/*.swift
```

After a Figma export: `node normalize.mjs && node build.mjs && node generate-drydock-swift.mjs --verify`. Both generators resolve through `drydock-tokens.mjs`, so web and native cannot disagree. `CLAUDE.md` documents the token layers, the CSS output and every component's rulings.

### Layout

| Path | What |
|---|---|
| `tokens/` | Primitives, brands, themes, breakpoints, density (derived from `figma-export/`) |
| `generated/` | The built CSS, the Tailwind v4 theme map and the v3 preset |
| `src/styles/` | The hover variant and page ground, the open-license and commercial fonts, the composite text styles |
| `src/Components/UI/` | The components, each with its stories and MDX docs |
| `src/Components/Brand/` | Brand pieces: the logo, Iso Nav, CJ Lights |
| `src/site/` | drydock.design: the hub pages, the hero graphics, the Builder |
| `src/index.ts` | The package entry |
| `DrydockKit/` | The SwiftUI port |
| `docs/` | The install guide and working notes |
| `skills/` | The Drydock agent skill |

### Package and Release

```sh
npm run build:package    # dist-package/drydock-design-system-<version>.tgz
npm run verify:package   # installs that tarball into a fresh Vite + React + Tailwind project and renders it
npm run release -- patch # bump, build, verify, changelog, tag, publish, deploy, push (asks for the npm 2FA code)
```

Release notes go under `## Unreleased` in `CHANGELOG.md` before running the release. Versions on npm are immutable.

### Site Deploy

```sh
npm run build:site       # dist/ = the site + /storybook/ + /package/
npm run deploy           # build:site + wrangler deploy (Cloudflare Worker "drydock")
```

## Brands

Drydock, DD Mono Sharp, CombJelly, DeadByte, Lyfeboat and Swaytide. Themes light and dark. Density tight, normal and loose. The Builder on the site derives new brands from the same primitives and exports them as a bundle.
