# Figma reconciliation — components built without the MCP

The Figma Desktop MCP hit its daily quota at ~01:10 on 2026-09-07 ("Rate limit exceeded, please try again tomorrow")
and stayed limited all day. Everything below was built after that with **behaviour and structure final** but the
**skin inferred** — from the whole-file node tree (`get_metadata` on `0:0`: outer sizes only for symbols; instances
carry their children), page screenshots, Tej's screenshots of the Figma components, and the system's own patterns.
None of it has had `get_design_context` / `get_variable_defs` run against it. Treat every value listed as unverified
until it has.

Each component's `.tsx` doc comment and `.mdx` carries a "Figma reconciliation pending" callout — remove those as
each one is reconciled. Node ids are in the Drydock Figma file.

## Checklist

| # | Component | Figma node(s) | What was inferred (and from what) |
|---|---|---|---|
| 1 | **Card** (`CardBase`) — `src/Components/UI/Card` | 4602:33165 | Surface = the system glass pattern (`surface-transparent-primary-action-10-inverted` + `stroke-subtle` + Mist Shadow lg), `corner-md`, `p-xl`, `gap-density-md`; title `header-md-semibold`, body `body-lg`, caption `body-md text-secondary` top-right; `interactive` hover (`primary-action` stroke + `-25` fill). Outer size from the node tree only. |
| 2 | **Modal** — `src/Components/UI/Modal` | 4602:34103 / 34116 / 34129 (Narrow · Normal · Wide) | Widths 400 / 600 / 800 (node tree). Header = 40px icon disc + `Dialog.Title` + generic circle ×; header / body / footer rhythm and paddings from the page screenshot; scrim `surface-scrim-medium`; footer generic secondary cancel + primary confirm. Same glass surface as Card. |
| 3 | **Drawer** — `src/Components/UI/Drawer` | 4602:34186 (Size: Phone) | Bottom sheet default (grab handle, rounded top), 400px left / right panel; reuses the Modal header / body / footer — every value shared with Modal is equally unverified. |
| 4 | **Loader** — `src/Components/UI/Loader` | 4531:19388 (+ `CJ_LightLoader` 4531:19086) | Size ramp mirrors Button's icon sizes (14 / 20 / 24 / 32 / 48). `label` = `header-md` `text-primary`, `caption` = `body-lg` `text-secondary`, `gap-2xs`, spinner in `primary-action` — from Tej's screenshot. Measured 291 × 83 vs Figma 292 × 77: width matches, **6px taller** — gap or line height differs. |
| 5 | **TopNav** — `src/Components/UI/Navigation/TopNav.tsx` | 4531:24229 | 1096 × 96 from the node tree. `surface-elevation-0`, bottom rule `stroke-neutral-subtle` (unverified — may not exist), `px-3xl`, brand → links gap `3xl`, link gap `xl`, wordmark 40 tall in `primary-action`, links = Classic Tab `label-md` no underline (`text-tertiary` / active `text-primary`), secondary "Call to Action" — from Tej's screenshot. |
| 6 | **SideNav** — `src/Components/UI/Navigation/SideNav.tsx` | 4531:24230 (Expanded) / 24265 (Collapsed) | 290 / 96 wide from the node tree. Rail `surface-elevation-0` `px-sm py-lg`, rows 72 tall `px-xl` `gap-sm` `label-md` (72 chosen so the collapsed row is a perfect circle), active `surface-primary-elevation-3` + `primary-contrast`, hover `surface-transparent-primary-action-10`, rule `stroke-neutral-subtle` `mx-md`, cube mark full-width left-aligned, `SidebarSimple` Medium tertiary IconButton bottom-left — all from Tej's screenshot. Check the active fill token especially (teal read off a screenshot). |
| 7 | **NavSideDrawer** — `src/Components/UI/Navigation/NavSideDrawer.tsx` | 4531:25218 | 300 × 445 sheet, logo 40 × 35 at 12 / 16, links 276 × 42 from the node tree; `surface-primary-elevation-1` + Paper Shadow lg from build-time notes; links = Classic Tab sm **without underline** (Tej's ruling). Ink of the active link unverified. |
| 8 | **BottomNav** — `src/Components/UI/Navigation/BottomNav.tsx` | 719:6985 (bar), 719:7537 / 7542 (item Active: True / False) | 393 × 52 bar, 31 × 44 items at x 32 / 131 / 231 / 330 from the node tree; `surface-primary-elevation-1`, `stroke-neutral-subtle` top rule, icon 24 Light / Fill, `body-md` label `3xs` below, `text-tertiary` / `primary-action` — colours from the page screenshot. Home-indicator strip intentionally omitted (design placeholder). |

Related, built from other sources rather than the MCP:

- **DrydockLogo `variant="mark"`** (`src/Components/Brand/DrydockLogo.tsx`, path in `logoPaths.ts`) — the cube D path came from the site's `IsoColumnSvg` tracing; the only Figma evidence is the 40 × 35 `DrydockLogo` instance in NavSideDrawer (ratio matches, 1.136). Confirm against the Figma `DrydockLogo` component's mark variant.
- **IsoNav** (`src/Components/Brand/IsoNav`) — parallelogram + label paths traced from Figma for drydock.com earlier; state fills (Default / Hover / Active) mirror the site, not a fresh pull of `_IsoNavItem` 3228:1379.

## Figma changes made since parity (re-pull these too)

- **Button — Xs size** (Tej, 2026-09-07 afternoon): the Xs variant's size changed in Figma. Re-pull the Button set's
  Xs variant and reconcile `size: xs` in `src/Components/UI/Button/Button.tsx` (currently `p-sm gap-2xs label-xs
  rounded-button-3xs`, icon 14) plus IconButton's Xs circle; re-run the Button verification. If the change was to the
  `button-xs` size / corner *variable* rather than the component, re-export variables instead (figma-export →
  `normalize.mjs` → `build.mjs` → `generate-drydock-swift.mjs --verify`).

- **ToolTab — renamed + new Vertical variant** (Tej, 2026-09-07 afternoon): the Figma `ToolTab` component is now
  `ToolTab/Horizontal`, and a new `ToolTab/Vertical` component was added that differs from it. Re-pull both. Today's
  `ToolTab` / `ToolTabBar` (`src/Components/UI/Tabs/ToolTab.tsx`, `ToolTabBar.tsx`) mirror the horizontal one; the
  vertical one needs a design context pull before deciding whether it is an `orientation="vertical"` prop on the
  same component (Base UI Tabs supports `orientation`, keyboard becomes ↑ / ↓) or a separate component — depends on
  how different its anatomy is. Update the Storybook tree (Tabs page) to the new names either way.

## When the MCP is back

1. Run `scratchpad/pull-all.sh` (or let the quota watch do it) — it saves every design context + screenshot above to
   `figma-pull/` before anything else spends quota. Front-load pulls for a whole page before building.
2. Per component: diff tokens / geometry / type against the pulled context and `get_variable_defs`, fix, run the
   icon-weight detector, delete the "Figma reconciliation pending" callouts in the `.tsx` and `.mdx`.
3. Re-run the verification scripts (`verify-nav2.mjs`, `shoot-cardmodal.mjs`, `sweep-all.mjs`, `sweep-docs.mjs`),
   commit per page, then delete this file.

Built **with** full design contexts before the limit (at parity, nothing to do): Notifications (Snackbar,
AlertBanner, AlertDialogue), Selections (MenuItem, Toggle, Menu, Dropdown), Text Fields, SearchBar, Tabs, Chip /
FilterRow, Button / IconButton, Tooltip.
