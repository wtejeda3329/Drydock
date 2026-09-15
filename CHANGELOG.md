# Changelog

Drydock follows semantic versioning. While the version is 0.x, a minor bump (0.2.0) may change token names or component props; a patch bump (0.1.1) is fixes and additions only. Each entry says what changed and what, if anything, a project has to do when it updates.

## Unreleased

- Buttons, chips and interactive cards dim when they are disabled but stay focusable. Base UI swaps the native attribute for `aria-disabled` in that case, so the `:disabled` selector alone stopped matching and the control read as live.
- Modals cap to the viewport that is actually on screen and scroll in the body only, so a tall one no longer runs under mobile Safari's bars or feels like a box inside a box.
- Tooltips open on a tap wherever the pointer is coarse; on a touch screen they never opened at all.
- Accordion titles wrap instead of truncating, and an accordion in a narrow container steps down to the size that fits, measured off itself rather than the viewport.
- Navigation game: a hundred containers to clear at twice the old spawn rate, and a container never enters where it would seal the last way through, so no run is unwinnable. A click inside the card pauses it; a second click picks it back up.
- Accessibility: a loading button keeps its name for screen readers (hiding the label for the spinner hid it from assistive tech too), a dropdown's popup is named, a search bar's landmark is named, and `MenuSurface` takes a `searchLabel` for the bar it builds. Names are applied after the props spread so an optional label forwarded as `undefined` cannot blank them.
- Tests: `npm test` runs every story in a real browser with axe enforced; it was report-only before.
- Builder: Advanced Color Mapping and Upload Fonts say "Coming soon" in visible copy instead of a hover tooltip, with the workaround spelled out.
- Builder: a custom brand's stroke follows its own primary. It is a composed token, so the value the Builder set was ignored and every custom brand drew its inputs, dropdowns, cards and menu edges in the starting brand's color. Brands saved in the switcher correct themselves; re-export any bundle downloaded before this.
- CJ Lights are brand-aware: CombJelly keeps its own colors, every other brand's pills take that brand's tokens (`--dd-cj-light-1…18` in `styles/base.css`); explicit `fills` still override.
- Site: the homepage's sail image is a 394 KB WebP instead of a 16 MB PNG; hub pages, hero graphics and the Builder load on demand, so a first visit downloads a quarter of the script it used to; the homepage's Components and Builder cards link to their own pages.

## 0.1.1 — 2026-09-10

- Site: live at drydock.design (and www), with the workers.dev address kept as a fallback.
- Site: product analytics (PostHog, cookieless, no banner) with a typed event map, page views per route, switcher / tab / section / demo events, the Builder funnel, the game, Storybook, a Worker that counts tarball downloads and npm's daily downloads, a privacy page, and `npm run verify:analytics`. The package itself still ships no telemetry.
- Package: source maps no longer ship (the compiled modules are readable as they are); the `repository` field is gone since the repo is private; the token snapshots stay out of the tarball.
- Docs: the install guide, the skill and the Builder export lead with `npm install drydock-design-system`.
- Storybook: every component page now carries usage guidelines (when to use, when not to and what instead), do-and-don't recommendations, content rules, accessibility notes with the keyboard map, and related links; Accordion, Drydock Logo and Light Loader gained full pages; import examples use the package name; section headings in Title Case.
- Site: demo button labels and section titles in Title Case; the Cards and Accordions exhibits carry real copy instead of Lorem ipsum; the Builder's example page copy fixed; a 404 page; per-page titles; a Storybook link in the header; social and search meta.

## 0.1.0 — 2026-09-09

First release on npm.

- Tokens for six brands (Drydock, DD Mono Sharp, CombJelly, DeadByte, Lyfeboat, Swaytide), light and dark themes, three densities, desktop and mobile breakpoints.
- Components on Base UI: Button, IconButton, Chip, FilterRow, TextField, VerificationCode, SearchBar, Toggle, Menu, MenuItem, Dropdown, the Tabs family, Card, Modal, Drawer, Accordion, Tooltip, Snackbar, AlertBanner, AlertDialogue, TopNav, SideNav, NavSideDrawer, BottomNav, IsoNav, Loader, LightLoader, the brand marks and CJ Lights.
- `drydock.css` for Tailwind v4 projects and `drydock.compiled.css` for projects without Tailwind; the open-license fonts self-hosted; the Tailwind v3 preset.
- The install guide (README) and the Drydock agent skill.
