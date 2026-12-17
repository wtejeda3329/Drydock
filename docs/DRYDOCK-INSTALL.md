# Drydock Design System

Drydock is a design system that supports any brand you could imagine, thanks to a token pipeline that goes from Figma variables all the way to React and Tailwind v4. One codebase carries six brands, light and dark themes, and three densities, so a new brand is a set of choices on top of the system, not a fork of it.

It's built to be read by people and by the AI models that build with them. Every install ships an agent skill, a `drydock.json` index of every token and component, and a usage guide for each component, so Claude Code, Cursor, or Codex reads the actual tokens and components instead of guessing at them.

The site is <https://drydock.design>; the component reference (Storybook) is <https://drydock.design/storybook/>. This file ships as the package README and inside every Builder brand bundle.

## Requirements

- React 19 and React DOM 19.
- Tailwind v4.1 or later, recommended. A compiled stylesheet is included for projects without Tailwind (step 2).
- `@base-ui/react` 1.8 or later and `@phosphor-icons/react` 2.1.10 or later, installed next to the package (peer dependencies).

## 1. Install the Package

```sh
npm install drydock-design-system
npm install react@19 react-dom@19 @base-ui/react @phosphor-icons/react
npm install -D tailwindcss @tailwindcss/vite
```

The package is on npm as `drydock-design-system`. To pin a version, pin it there: `npm install drydock-design-system@0.7.3`, or an exact version in `package.json`. Every version stays on npm for good.

The site also serves the latest build, for an environment without registry access: `npm install https://drydock.design/package/drydock-design-system.tgz`. That address is not pinned: it always holds the newest release, and each release replaces it. The site keeps only that one version (`https://drydock.design/package/index.json` names it), so the versioned file next to it, `drydock-design-system-<version>.tgz`, is gone after the next release; don't put either address in a `package.json` you mean to keep. From a checkout of the Drydock repo, `npm run build:package` writes the tarball to `dist-package/`.

## 2. Load the Stylesheet

**With Tailwind v4** (Vite: the `@tailwindcss/vite` plugin; Next.js: `@tailwindcss/postcss` with `postcss`), import Drydock from your main CSS file:

```css
@import "drydock-design-system/drydock.css";
```

In a new app, this line replaces the template's own CSS: Vite's `src/index.css` (delete `App.css` and its import too), Next.js's `app/globals.css`, React Router's `app/app.css`. The template's rules sit outside Tailwind's layers, so they would override Drydock's type and colors, and some of them use Tailwind's default colors (`bg-white`, `dark:bg-gray-950`), which don't exist here. The Tailwind setup create-next-app writes works as is.

That is the whole Tailwind setup. The stylesheet imports Tailwind itself, registers the package's component sources so the classes they use are generated, and loads the tokens for every brand and theme, the open-license fonts and the composite text styles. Put your own `@source` and `@theme` rules after it. Tailwind's default color palette is turned off; only Drydock's tokens exist.

**Without Tailwind**, import the compiled stylesheet once from your entry file:

```js
import 'drydock-design-system/drydock.compiled.css'
```

It carries Tailwind's preflight, the tokens, every utility the components use and every composite text style. For your own layout, use the custom properties directly: `color: var(--dd-text-primary)`, `padding: var(--dd-space-md)`.

## 3. Set the Brand, Theme and Density

Put the three attributes on the root element (or on any subtree: the tokens are scoped, and portaled popups land inside the nearest `data-brand` scope on their own).

```html
<html data-brand="drydock" data-theme="dark" data-density="normal">
```

| Brand | `data-brand` |
|---|---|
| Drydock | `drydock` |
| DD Mono Sharp | `dd-mono-sharp` |
| CombJelly | `combjelly` |
| DeadByte | `deadbyte` |
| Lyfeboat | `lyfeboat` |
| Swaytide | `swaytide` |

`data-theme` is `dark` or `light`. `data-density` is `tight`, `normal` or `loose`, and it goes on the same element as `data-brand` or below it. A brand made in the Builder (step 9) adds its own `data-brand` value. In Next.js, they go on `<html>` in `app/layout.tsx`.

## 4. Use the Components

```tsx
import {Button, TextField, Modal} from 'drydock-design-system'
import {ArrowRightIcon} from '@phosphor-icons/react'

<Button hierarchy="primary" size="md" trailingIcon={ArrowRightIcon}>Continue</Button>
```

**Next.js (App Router):** every component renders from a Server Component (a page, by default). A page that hands a component a function, such as an `onClick` or a Phosphor icon as `trailingIcon` as above, needs `'use client'` at its top, or that part in a file of its own that has it. So do the helpers exported beside the components: the style helpers (`buttonStyles`, `glassSurface`, `textLinkStyles`), DatePicker's `toDateKey` and `fromDateKey`, and their constants.

Every component ships with TypeScript types, so the props show in your editor; the declarations live under `node_modules/drydock-design-system/dist/`. Storybook documents each one with its variants and states.

| Family | Components |
|---|---|
| Actions | `Button`, `IconButton`, `Chip`, `FilterRow`, `TextLink` |
| Inputs | `TextField`, `VerificationCode`, `SearchBar`, `DatePicker`, `Toggle`, `Checkbox`, `Radio` |
| Selections | `Menu`, `MenuSurface`, `MenuItem`, `Dropdown` |
| Tabs and Toolbars | `ClassicTabBar`, `ClassicTab`, `PillTabBar`, `PillTab`, `SegmentedControl`, `Tabs`, `Toolbar` and its items |
| Steps | `Stepper`, `StepperPill` |
| Surfaces | `Card`, `Modal`, `Drawer`, `Sheet`, `Accordion`, `Tooltip`, `Scrim`, `ScrollFade` |
| Notifications | `Snackbar`, `AlertBanner`, `AlertDialogue` |
| Navigation | `TopNav`, `SideNav`, `NavSideDrawer`, `BottomNav`, `IsoNav` |
| Loading | `Loader`, `LightLoader`, `Skeleton` (with `SkeletonText` and `SkeletonGroup`) |
| Charts | `StatTile`, `DailyLine` |
| Brand | `DrydockLogo`, `IsoColumnSvg`, `CJLights` and its variants |

Helpers: `cn()` (clsx + tailwind-merge), `useTokenScope()` for anything you portal yourself, `useScrollFade()` (which edges of a scroller hide content, for the `scroll-fade` utility), `useKeyboardScroll()` (whether a cut-off region needs to be a Tab stop), `useMediaQuery()` and `useLoadingDelay()` (show a loading state only once a load has lasted 300 ms).

Interactive components are built on Base UI. They carry the keyboard behavior, focus management and ARIA roles already, and expose state through data attributes (`data-open`, `data-pressed`, `data-selected`, `data-highlighted`) that you can style.

## 5. Use the Tokens

Use the Tailwind utilities that the theme map defines. `generated/tailwind.theme.css` in the package lists every name; `generated/drydock.css` holds the values per brand and theme.

- Colors: `bg-primary-action`, `text-text-primary`, `border-stroke-subtle`, `bg-surface-primary-elevation-2`, `text-primary-contrast`.
- The brand colour as ink: `primary-action` is a fill (primary buttons, selected chips, toggles). For brand-coloured text, icons, outlines and focus rings use `text-primary-ink`, `border-primary-ink` and `outline-primary-ink`: in light mode `primary-action` is a mid-tone that fails contrast as ink, and `primary-ink` is the brand's deep end (in dark the two are the same). `primary-ink-muted` is the quieter form, for a tab at rest.
- Spacing, on the X axis: `px-md`, `gap-xl`, `mx-sm`.
- Density, on the Y axis: `py-density-md`, `gap-density-sm`. These follow `data-density`.
- Corners: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill`.
- Shadows: `primary-shadow-{sm,md,lg}`, `paper-shadow-*`, `mist-shadow-*`, `neu-shadow-*`.
- Text: one composite class per element. It sets family, size, line height and weight together: `display-7xl-bold`, `header-xl-semibold`, `body-md`, `body-sm-medium`, `accent-2xl`. `styles/utilities.css` lists them all.

House rules, the ones the components already follow:

- Never a raw hex, pixel or font value. Everything comes from a token.
- Vertical padding and gaps use the density tokens; horizontal padding uses the plain spacing tokens. A design that
  specifies a fixed vertical value instead is making a decision (that element does not breathe when the reader
  changes density), so ask the design owner rather than converting it or keeping it on your own judgement. Several
  Drydock components hold fixed geometry this way, with the reason written beside the lint exemption.
- Every clickable element has a hover state.
- With no design to follow, `body-md` (16px) reads as primary copy and `body-sm` (14px) as secondary: a starting point, not a rule. A design's own sizes always win.
- Titles and button labels in Title Case; body copy in sentence case.

## 6. Fonts

The package self-hosts the open-license faces the brands use, and the stylesheet declares them: Alice, Space Grotesk, IBM Plex Sans, Raleway, Open Sans, Oxanium and IBM 3270, all under the SIL Open Font License (its text and each face's copyright are in `fonts/`). Nothing to configure.

Commercial faces are never included. A brand that uses one falls back to the next family in the stack until you license the face and add your own `@font-face` under the same family name.

| Brand | Display | Header | Body | Accent |
|---|---|---|---|---|
| Drydock | Refrigerator Deluxe † | Helvetica ‡ | IBM Plex Sans | Paris Script † |
| DD Mono Sharp | Refrigerator Deluxe † | Helvetica ‡ | IBM Plex Sans | Paris Script † |
| CombJelly | Alice | Space Grotesk | IBM Plex Sans | Paris Script † |
| DeadByte | Snowbell † | IBM 3270 Semi-Condensed | Oxanium | Paris Script † |
| Lyfeboat | Raleway | Raleway | Open Sans | Hamilton Script † |
| Swaytide | Futura † | Space Grotesk | Open Sans | Charlotte † |

† Commercial, not included. ‡ A system font on Apple platforms; elsewhere it falls back to the stack.

## 7. With an AI Agent

The package includes the Drydock agent skill at `skills/drydock-design-system/SKILL.md`. To give it to your agent, copy it yourself into your project as `.claude/skills/drydock-design-system/SKILL.md` for Claude Code, or paste its contents as instructions for Cursor or Codex. (An agent reading this leaves that to the user: it reads the skill where it is, in `node_modules`.) It tells the agent how to find token names, which text classes exist, the density rule, the hover rule and the Base UI conventions, so it builds with Drydock instead of around it.

Next to it is `drydock.json`, a generated index of the system as this version actually is:

```js
import index from 'drydock-design-system/drydock.json' with {type: 'json'}
// or just read node_modules/drydock-design-system/drydock.json
```

It lists every token name with the Tailwind utilities it spells, every composite text style and shadow, the brands, themes and densities, every component with its own props, their types, their documentation and a pointer to its usage guide (`usage`, a Markdown file under `docs/components/`: when to use it, when not to, and its Do / Don't table), and the house rules. It is written at build time from the same outputs the package ships, so it can never describe a version you do not have installed. An agent that reads it first stops guessing class names; `where` points at the files that hold the values.

The package also ships an ESLint plugin that enforces the rules the index states (see the next section).

## 8. Lint the Rules

Raw hex, hand-composed type styles, a density token on the horizontal axis and class names built from template literals are the four mistakes that undo the system quietly. The package includes a flat-config ESLint plugin that catches them:

```js
// eslint.config.js
import drydock from 'drydock-design-system/eslint'

export default [
    // …your config
    drydock.configs.recommended,
]
```

Four rules, all fixable by hand in seconds: `drydock/no-raw-values`, `drydock/use-text-styles`, `drydock/spacing-axis`, `drydock/literal-class-names`. `drydock.configs.recommended` reports them as errors on `**/*.{ts,tsx,js,jsx,mts,mjs}`; take the plugin alone (`plugins: {drydock}`) to set your own severities, and turn a rule off in files that legitimately break it (a docs exhibit of the raw scale).

## 9. A Brand From the Builder

The Builder at <https://drydock.design/playground> designs a new brand on top of Drydock and downloads a bundle: the brand's stylesheet, its tokens in Drydock's format and as Figma variables, its open-license fonts, an accessibility report, this file and the skill. Its `LLM-INSTRUCTIONS.md` walks an agent through installing Drydock and adding the brand.

## 10. Tailwind v3

Use `generated/tailwind.preset.cjs` in your `presets` array, load `generated/drydock.css`, and port the `@utility` blocks in `styles/utilities.css` into an `@layer utilities` block of your own stylesheet.

## 11. SwiftUI

DrydockKit, a Swift package in the Drydock repository, mirrors every token for iOS and macOS with the same brand, theme and density switches and the same compound text styles.

## Telemetry

None. The package, its stylesheets and the Builder's exports contain no analytics, no network calls and no tracking of any kind. drydock.design itself measures its own use, cookieless and anonymously; see <https://drydock.design/privacy>.

## License

Drydock is released under the MIT License, copyright Will Tejeda. Use it freely, in commercial products too; keep the copyright and license notice (the `LICENSE` file) with every copy or substantial portion, which is how the credit travels. The fonts carry their own licenses: the bundled faces are under the SIL Open Font License (`fonts/OFL.txt`, with each face's copyright in `fonts/LICENSES.md`), and the commercial faces are not included.

## Versions

`package.json` in the package records the Drydock commit it was built from (`drydock.commit`) and when (`drydock.builtAt`).
