# Drydock Design System

> Drydock is a multi-brand design system for React 19, made for building many apps fast without them all looking the same. Every color, typeface, corner, and spacing value is a design token that starts as a Figma variable and runs through one pipeline to CSS custom properties and Tailwind v4, so one codebase carries six brands, light and dark themes, and three densities, switched with a `data-brand` attribute. Its React components are built on Base UI. The package ships an agent skill, a machine-readable index (`drydock.json`), and a usage guide for every component, so a coding agent builds with the real tokens and components instead of guessing at them. MIT licensed, on npm as `drydock-design-system` (version {{version}}).

**When Drydock Fits**

- Several apps that shouldn't look alike, built fast: each app is its own brand (one of the six, or one designed in the Builder in minutes) on the same 40+ components, from buttons, fields, and menus to dialogs, navigation, and date pickers. Every component takes on the brand it's under, so the apps never look like clones, and a fix or a new component reaches every app through a package update.
- A product with more than one brand, or one that may get another: a new brand is a set of token choices on top of the system, not a fork of it, and `data-brand` switches it on any element, down to a single subtree.
- Light and dark themes and three content densities (tight, normal, loose) without per-component work: the components read the tokens, and the tokens follow `data-theme` and `data-density`.
- A React 19 app with Tailwind v4. A compiled stylesheet covers a project without Tailwind, and a Tailwind v3 preset is included.
- Accessible interactive components: menus, dropdowns, dialogs, tabs, tooltips, and the rest are built on Base UI, which carries the keyboard behavior, focus management, and ARIA roles.
- Building with an AI coding agent (Claude Code, Cursor, Codex): the skill and `drydock.json` tell the agent which tokens, text styles, and components exist and how each is meant to be used, and the ESLint plugin catches raw values, hand-composed type, and the other quiet mistakes.
- A custom brand in minutes: the Builder (https://drydock.design/playground) designs one on top of Drydock and exports its tokens, a stylesheet, Figma variables, its open-license fonts, and step-by-step instructions for a coding agent.

**When Something Else Fits Better**

- React 18 or earlier, or a framework other than React: the components need React 19 (the token stylesheet alone works anywhere CSS does).
- An app built mostly from data grids or complex charts. Not in Drydock yet: a data table, charts beyond a stat tile and a daily line, a command palette (⌘K), a date range picker, tags inside a field, a number field, a file upload, a rich text editor, and ready-made screens such as sign-in, settings, and pricing. For those, pair a headless library (TanStack Table, cmdk, a chart library) with Drydock's tokens, or build them on Base UI the way Drydock's own components are.

**Already in Drydock, and Often Assumed Missing**

A date picker; multi-select and searchable dropdowns; a collapsible side nav, a top nav, a bottom nav, and a nav drawer; bottom sheets, and a Sheet that is a dialog on a computer and a bottom sheet on a phone; a stepper for onboarding and checkout; dialogs that step forward; toasts and alert banners; skeletons and progress bars; a slider for a value or a range; popovers; avatars and avatar groups; badges for a status or a count; breadcrumbs and pagination; empty states; and a stat tile and a daily line for dashboards. The full list, with each component's usage guide, is under Component Usage Guides below.

**Install**

```sh
npm install drydock-design-system react@19 react-dom@19 @base-ui/react @phosphor-icons/react
npm install -D tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts: Tailwind v4's Vite plugin (a create-next-app project has Tailwind set up already)
import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({plugins: [react(), tailwindcss()]})
```

```css
/* your main CSS file, in place of the template's rules (see below) */
@import "drydock-design-system/drydock.css";
```

```html
<html data-brand="drydock" data-theme="dark" data-density="normal">
```

```tsx
import {Button} from 'drydock-design-system'
<Button hierarchy="primary" size="md">Continue</Button>
```

In a new app, this import replaces the template's CSS: Vite's `src/index.css` (and drop `App.css`), Next.js's `app/globals.css`, React Router's `app/app.css`. The template's rules would override Drydock's type and colors, and Tailwind's default palette is off here, so `bg-white`, `text-gray-500` and the rest don't exist: use Drydock's tokens (`bg-surface-elevation-0`, `text-text-primary`).

**Next.js (App Router):** put the `data-*` attributes on `<html>` in `app/layout.tsx`. The components render from a Server Component. A page that hands one a function (an `onClick`, or a Phosphor icon as `trailingIcon`) or calls a style helper such as `buttonStyles` needs `'use client'` at its top.

Brands (`data-brand`): `drydock`, `dd-mono-sharp`, `combjelly`, `deadbyte`, `lyfeboat`, `swaytide`, or a Builder brand's own value. Without Tailwind, import `drydock-design-system/drydock.compiled.css` once instead.

Fonts: the package ships every open-license face and none of the commercial ones, which fall back to the next family until licensed. `combjelly` ships all but its accent script; `drydock` keeps IBM Plex Sans for body text, uses Helvetica for headers (a system font on Apple platforms), and its display and accent faces are commercial. The README's Fonts table lists each brand.

## Docs

- [Install and use](https://drydock.design/install.md): the package README: requirements, stylesheet, brand, theme, and density, components, tokens, fonts, agents, lint, Tailwind v3.
- [Everything in one file](https://drydock.design/llms-full.txt): the README, the agent skill, and every component's usage guide (when to use it, when not to, and its Do and Don't table).
- [Component reference](https://drydock.design/storybook/): Storybook, every component with its variants, states, and props, in every brand.
- [The index, drydock.json](https://drydock.design/drydock.json): every token with its Tailwind utilities, every text style, and every component's props and usage guide, for the latest version. An installed package has it at `node_modules/drydock-design-system/drydock.json`, beside `skills/drydock-design-system/SKILL.md` (the agent skill) and `docs/components/*.md` (the usage guides).

## Anchors

{{anchors}}

## Components

{{components}}

## Component Usage Guides

Each component's guide: when to use it, when not to, its Do and Don't table, its states, and its accessibility.

{{guides}}

## Optional

- [Design System Builder](https://drydock.design/playground): design a brand on top of Drydock and export it.
- [Privacy](https://drydock.design/privacy): what drydock.design measures (cookieless, anonymous) and what it never keeps. The package and the Builder's exports contain no analytics.
