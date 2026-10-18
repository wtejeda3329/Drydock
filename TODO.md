# Drydock To-Do

Queued Drydock work. Tej has Figma for every item below: read the design
(`get_variable_defs` + the page's `get_metadata`) before building.
Move items to **Done** with the date when they ship.

## Queued (Tej, 2026-10-17)

### 1. Scrim component
- [x] Built 2026-10-18 (unreleased). See **Done**.

### 2. Toggle and Base Toggle
- [ ] Today's `Toggle` (the switch on its own) becomes the **base toggle**.
- [ ] A new **`Toggle`** pairs that switch with a label, taken as a prop.
      The label is part of the hit target and gets a hover state.
- [ ] Update the call sites, docs (mdx), stories, CHANGELOG and SKILL.md.
      Renaming `Toggle` is a breaking change for anyone using the switch on
      its own.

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
- 2026-10-18 — `Scrim` (light / medium / heavy, blurs 12 / 8 / 4px, half
  Figma's labels). Modal, Drawer, NavSideDrawer and AlertDialogue take a
  `scrim` prop and draw it; dialogs now blur 8px instead of 4px. Unreleased.
