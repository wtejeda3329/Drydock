# Changelog

Drydock follows semantic versioning. While the version is 0.x, a minor bump (0.2.0) may change token names or component props; a patch bump (0.1.1) is fixes and additions only. Each entry says what changed and what, if anything, a project has to do when it updates.

## Unreleased

- Package: source maps no longer ship (the compiled modules are readable as they are); the `repository` field is gone since the repo is private; the token snapshots stay out of the tarball.
- Docs: the install guide, the skill and the Builder export lead with `npm install drydock-design-system`.

## 0.1.0 — 2026-09-09

First release on npm.

- Tokens for six brands (Drydock, DD Mono Sharp, CombJelly, DeadByte, Lyfeboat, Swaytide), light and dark themes, three densities, desktop and mobile breakpoints.
- Components on Base UI: Button, IconButton, Chip, FilterRow, TextField, VerificationCode, SearchBar, Toggle, Menu, MenuItem, Dropdown, the Tabs family, Card, Modal, Drawer, Accordion, Tooltip, Snackbar, AlertBanner, AlertDialogue, TopNav, SideNav, NavSideDrawer, BottomNav, IsoNav, Loader, LightLoader, the brand marks and CJ Lights.
- `drydock.css` for Tailwind v4 projects and `drydock.compiled.css` for projects without Tailwind; the open-license fonts self-hosted; the Tailwind v3 preset.
- The install guide (README) and the Drydock agent skill.
