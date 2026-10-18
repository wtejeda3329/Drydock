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
- [ ] **ToolTab/Vertical: XSmall.** The counterpart of the horizontal
      XSmall that already shipped. Today a vertical tab falls back to the
      Small tile.
- [ ] **ToolTabBar/Vertical/Stacked**: a new variant.
- [ ] **ToolTabBar/Vertical/InLine**: a new variant.
- [ ] The existing bar is renamed **ToolTabBar/Horizontal** in Figma. Match
      the names in code and Storybook. The current `orientation="vertical"`
      prop has to map onto Stacked or InLine.

## Done
- 2026-10-18 — `ToggleBase` (the bare switch) and `Toggle` (switch + required
  `label`), Figma 4957:3933: label ink by state, Large label size, row-wide
  hover. Breaking: a label-less `Toggle` becomes `ToggleBase`. Unreleased.
- 2026-10-18 — `Scrim` (light / medium / heavy, blurs 12 / 8 / 4px, half
  Figma's labels). Modal, Drawer, NavSideDrawer and AlertDialogue take a
  `scrim` prop and draw it; dialogs now blur 8px instead of 4px. Unreleased.
