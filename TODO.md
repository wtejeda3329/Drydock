# Drydock To-Do

Queued Drydock work. Tej has Figma for every item below: read the design
(`get_variable_defs` + the page's `get_metadata`) before building.
Move items to **Done** with the date when they ship.

## Queued (Tej, 2026-10-17)

### 1. Scrim component
- [x] Built 2026-10-18 (unreleased). See **Done**.

### 2. Toggle and Base Toggle
- [x] Built 2026-10-18 (unreleased). See **Done**.

### 3. Tabs: vertical ToolTab and ToolTabBar variants
- [x] Built 2026-10-18 (unreleased). See **Done**.

## Done
- 2026-10-18 — Tabs (Figma 4432:18816): ToolTab/Vertical XSmall (62 square);
  ToolTabBar `orientation="vertical"` = Vertical/Stacked, new
  `layout="inline"` = Vertical/InLine; vertical bars lose the tray (no fill,
  padding or shadow; gap 2xs, xs at Large). Unreleased.
- 2026-10-18 — `ToggleBase` (the bare switch) and `Toggle` (switch + required
  `label`), Figma 4957:3933: label ink by state, Large label size, row-wide
  hover. Breaking: a label-less `Toggle` becomes `ToggleBase`. Unreleased.
- 2026-10-18 — `Scrim` (light / medium / heavy, blurs 12 / 8 / 4px, half
  Figma's labels). Modal, Drawer, NavSideDrawer and AlertDialogue take a
  `scrim` prop and draw it; dialogs now blur 8px instead of 4px. Unreleased.
