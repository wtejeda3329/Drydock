# Drydock.com — hero graphics plan (Anchors first)

Drafted 2026-09-09 from the Figma site frames (the DD Site section) and Tej's Figma comments
(pulled 2026-09-09; the animation column quotes them). Where a graphic has no comment, the animation is a proposal and
is marked so.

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

| Page | Figma node | What it is | Build | Animation (Tej's comment, or proposal) | Size |
|---|---|---|---|---|---|
| Tokens (hero) | `3330:6899` + glass rects `3280:2776/2777` | Three isometric glass sheets stacked, top sheet lit, a dimension line at left, two frosted panels behind | Inline SVG from the Figma vectors, fills → `surface-primary-elevation-*`, strokes → `stroke-primary`; panels = divs with `backdrop-blur` + `surface-transparent-*` | *No comment on the hero.* Proposal: sheets assemble bottom→top on enter (rise + fade, 120ms stagger); dimension line draws; idle: top sheet floats 4px on an 8s ease; hover: layers fan apart 8px. Tej's comment on this page is for the **wave divider** below the hero: "squiggly should animate (like a jelly fish)" → the divider undulates on a slow loop (site-wide, every page has it) | M |
| Tokens (feature) | `3303:1865` D-Exploder (1160×1128) | Exploded isometric D in four layers on a blueprint grid, brackets + labels: *The interfaces the user sees / Theme & brand tokens / Density & breakpoint tokens / Primitive tokens* | Inline SVG (four layer groups + grid + brackets), labels as live text in `body-lg` | *No comment.* Proposal (the showstopper): layers start collapsed into one D; as the block scrolls into view they separate upward one by one, then brackets draw and labels fade in; scroll drives the separation on desktop, a single play on mobile | L |
| Colors (hero) | `3280:2892` | 748×526 mosaic: 11 rows × 20 tiles, 36px rounded squares in the seven semantic colours (primary, secondary, tertiary, splash 1–4), rows offset, some tiles at 50% | Pure CSS grid rendered from the token list — no assets, follows brand/theme automatically | Tej: "each of these grow and change color on hover" and (icons thread) "do the hover heatmap on colors only" → a **hover heatmap**: tiles near the pointer scale up and shift to another semantic colour, falling off with distance and easing back when the pointer leaves; idle: none needed (proposal: a faint slow shimmer so it reads as alive before hover) | S |
| Typography (hero) | `3280:2066` + texture `3280:2819` | "DRYDOCK" in the display face across three staggered rows, condensed and tall; top and bottom rows clipped and dimmed; paper grain (color-dodge 20%) | Live text in `--dd-font-family-display` (so it changes with the brand), rows clipped by the card, grain as a WebP overlay | Tej: "move up down left right, heighten and widen in a loop" → the letter rows translate on both axes and the letterforms stretch (scaleY) and widen (scaleX) on slow, offset loops; rows in alternating directions; hover pauses | M |
| Elevation (hero) | `3243:1724` + texture `3243:1749` | Paper-cut contour topography: five nested contour layers stepping through the primary surface shades with inner shadows; crumpled paper (soft-light 75%) | SVG contour paths from the Figma groups, fills bound to `surface-primary-elevation-1…5` (the graphic *is* the elevation scale), inner shadows as SVG filters, texture as WebP overlay | Tej: "can these move in like a delayed wave?" → the five contours enter one after another with a delayed wave (each layer slides/eases in from its resting offset, ~150ms stagger, outer→inner), then keep a slow breathing wave on loop with the same delay order; hover lifts the layers in sequence (growing shadow) | M–L |
| Icons (hero) | `3275:2121` | Nine columns of ten Phosphor icons (46px, light), columns vertically offset, icons at mixed opacity | Real `@phosphor-icons/react` components in a CSS grid — zero assets, already in the repo | Tej: "simple up down tickers" (and "just ticker for this one") → columns tick vertically, alternating up/down, seamless loop at slightly different speeds; hover pauses; reduced motion: static | S |
| Spacing & Sizing (hero) | — no Figma design | Proposed: nested rounded frames and rulers showing the spacing/density scale | Needs Tej's design, or approval of the proposal below | Frames expand and contract between tight → normal → loose densities in a loop, mirroring the density switcher | — |

Also from the comments, for later passes (Components pages): Buttons page — a static Drydock background in primary at
low opacity; Navigation — a simple looping translate with the drydock moving (turbulence on the letters where the boat is;
his bigger idea: a dodge-the-objects boat game that unlocks the secret nav bar); Loading — a glow travelling around the
loaders' offset stroke and middle ring; Chips — animate different selections; Accordions/Menus — animate disappearing
with a stylized 2D mouse; Text Fields — a typing animation; Snackbars — a bouncy rise. Nav: "have some fun with the
density selector menu". Homepage: a fourth switcher for style (standard / paper / mist / neubrutalism).

Suggested order: Icons → Colors → Typography → Tokens hero (+ jellyfish divider) → Elevation → D-Exploder → Spacing (after design).

Shipped (2026-09-09): Icons, Colors, Typography, Tokens hero + the jellyfish divider (site-wide, `WaveDivider`), Elevation (contours are surface-**secondary**-elevation-1…5 per the Figma bindings, card is surface-elevation-0), Spacing & Sizing (no Figma design — a proposal in the family: a component block whose gaps step through the brand's real density scale, measured live). Next: D-Exploder, then the Components-page graphics.
Icons and Colors are pure code and land in a day; Typography next; the SVG-based three need their vectors pulled
through the MCP (`get_design_context` exports the layer groups as SVG assets) and tokenised.

Assets on hand (scratchpad): screenshots of every hero (`figma_hero_*.png`, `figma_dexploder.png`) and the MCP
design contexts (`mcp-ctx-*.txt`) with the asset URLs for the vectors.
