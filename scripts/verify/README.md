# Verification harness

`npm test` runs the Storybook test project: every story rendered in a real browser (Playwright Chromium), its play
function executed, and **axe run against it — an accessibility violation fails the run** (`a11y: {test: "error"}` in
`.storybook/preview.tsx`). A story that exhibits a documented design decision axe disagrees with disables that one rule
in its own `parameters`, with a comment saying which decision and when it was flagged. First run on a machine needs
`npx playwright install chromium`.

Playwright (system Chrome) checks against the static Storybook build. `npm run verify` builds Storybook,
serves it on :8123, and runs the two sweeps; pass script names to add the per-page checks:

    npm run verify                                                        # build + sweep every story + every docs page
    npm run verify -- --no-build verify-navigation.mjs verify-card-modal-drawer.mjs

The sweeps fail on findings. The per-page scripts print measured geometry / tokens next to the Figma value they
mirror — read them, they are not pass/fail assertions. Screenshots land in `scripts/verify/out/` (gitignored).

| Script | Covers |
|---|---|
| `sweep-stories.mjs` | every story × (CombJelly dark, Lyfeboat light): page errors, console errors, unnamed buttons/links, images without alt, unlabelled inputs, empty roots |
| `sweep-docs.mjs` | every MDX docs page: errors + leftover "pending" callouts |
| `verify-navigation.mjs` | TopNav, SideNav (icons never move, collapse geometry), NavSideDrawer, BottomNav, Loader |
| `verify-card-modal-drawer.mjs` | Card, Modal (open / close / focus / scrim), Drawer sides, loaders per brand |
| `verify-selections.mjs`, `verify-notifications.mjs` | those pages' geometry, keyboard and ARIA |
| `verify-pilltab-*.mjs`, `verify-button-xs.mjs`, `verify-topnav-rule.mjs`, `verify-modal-light.mjs` | targeted checks added during the Figma reconciliation |
| `icon-weights.mjs` + `icon-targets.json` | which Phosphor weight a Figma icon export is (rasterised match); run from the repo root |

Rule of thumb from the reconciliation: colours come from `get_variable_defs`, never from an exported SVG's fill.
