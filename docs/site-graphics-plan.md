# Drydock.com — hero graphics plan (Anchors first)

Drafted 2026-09-09 from the Figma site frames (the DD Site section). Every animation below is a
**proposal** until Tej's Figma comments (which hold his animation ideas) are read in — the REST token in `.env` is
currently invalid (401), so comments could not be pulled yet. Replace the "Animation (proposed)" lines with his once
they're in.

Ground rules for all of them
- Built from tokens, not exported PNGs: fills bind to `--dd-*` so every graphic re-skins per brand and theme
  (the Figma comps are Drydock-green; on the site they must follow the switcher).
- Animate transform and opacity only; textures (crumpled paper, D&S grain) are static WebP overlays with the Figma
  blend modes.
- Enter animations trigger once via IntersectionObserver; idle loops are slow (6–20s) and subtle; hover adds a small
  response (hover states are mandatory site-wide).
- `prefers-reduced-motion` → the resting, fully-assembled frame. No animation library needed; CSS keyframes +
  transitions + one small hook. (Add `motion` only if the D-Exploder choreography outgrows CSS.)
- Each graphic is a component in `src/site/graphics/` taking `className`, dropped into the page's `PageHero graphic`
  (replacing `GraphicPlaceholder`).

| Page | Figma node | What it is | Build | Animation (proposed) | Size |
|---|---|---|---|---|---|
| Tokens (hero) | `3330:6899` + glass rects `3280:2776/2777` | Three isometric glass sheets stacked, top sheet lit, a dimension line at left, two frosted panels behind | Inline SVG from the Figma vectors, fills → `surface-primary-elevation-*`, strokes → `stroke-primary`; panels = divs with `backdrop-blur` + `surface-transparent-*` | Sheets assemble bottom→top on enter (rise + fade, 120ms stagger); dimension line draws (stroke-dashoffset); idle: top sheet floats 4px on an 8s ease; hover: layers fan apart 8px | M |
| Tokens (feature) | `3303:1865` D-Exploder (1160×1128) | Exploded isometric D in four layers on a blueprint grid, brackets + labels: *The interfaces the user sees / Theme & brand tokens / Density & breakpoint tokens / Primitive tokens* | Inline SVG (four layer groups + grid + brackets), labels as live text in `body-lg` | **The showstopper.** Layers start collapsed into one D; as the block scrolls into view they separate upward one by one (transform), then brackets draw and labels fade in; scroll position drives the separation on desktop (parallax), a single play on mobile | L |
| Colors (hero) | `3280:2892` | 748×526 mosaic: 11 rows × 20 tiles, 36px rounded squares in the seven semantic colours (primary, secondary, tertiary, splash 1–4), rows offset, some tiles at 50% | Pure CSS grid rendered from the token list — no assets, follows brand/theme automatically | A slow diagonal wave of opacity/scale travels across the grid (delay = row+col); every few seconds a handful of tiles crossfade to another semantic colour; hover: tiles near the pointer brighten | S |
| Typography (hero) | `3280:2066` + texture `3280:2819` | "DRYDOCK" in the display face across three staggered rows, condensed and tall; top and bottom rows clipped and dimmed; paper grain (color-dodge 20%) | Live text in `--dd-font-family-display` (so it changes with the brand), rows clipped by the card, grain as a WebP overlay | Rows drift horizontally in alternating directions (seamless slow marquee, 20s+); on enter the middle row's letters settle in one by one (rise + fade, 40ms stagger); hover pauses the drift | M |
| Elevation (hero) | `3243:1724` + texture `3243:1749` | Paper-cut contour topography: five nested contour layers stepping through the primary surface shades with inner shadows; crumpled paper (soft-light 75%) | SVG contour paths from the Figma groups, fills bound to `surface-primary-elevation-1…5` (the graphic *is* the elevation scale), inner shadows as SVG filters, texture as WebP overlay | Layers breathe: each contour eases on its own slow period (scale 1→1.02, 10–16s, staggered), pointer parallax shifts deeper layers less; hover lifts the layers in sequence with growing shadow — elevation, literally | M–L |
| Icons (hero) | `3275:2121` | Nine columns of ten Phosphor icons (46px, light), columns vertically offset, icons at mixed opacity | Real `@phosphor-icons/react` components in a CSS grid — zero assets, already in the repo | Columns scroll vertically at different speeds and alternating directions (seamless loop, 30–60s); icons twinkle (opacity); hover pauses; reduced motion: static grid | S |
| Spacing & Sizing (hero) | — no Figma design | Proposed: nested rounded frames and rulers showing the spacing/density scale | Needs Tej's design, or approval of the proposal below | Frames expand and contract between tight → normal → loose densities in a loop, mirroring the density switcher | — |

Suggested order: Icons → Colors → Typography → Tokens hero → Elevation → D-Exploder → Spacing (after design).
Icons and Colors are pure code and land in a day; Typography next; the SVG-based three need their vectors pulled
through the MCP (`get_design_context` exports the layer groups as SVG assets) and tokenised.

Assets on hand (scratchpad): screenshots of every hero (`figma_hero_*.png`, `figma_dexploder.png`) and the MCP
design contexts (`mcp-ctx-*.txt`) with the asset URLs for the vectors.
