# Drydock.design — hero graphics plan (Anchors first)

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
| Tokens (feature) | `3303:1865` D-Exploder (1160×1128) | Exploded isometric D in four layers on a blueprint grid, brackets + labels: *The interfaces the user sees / Theme & brand tokens / Density & breakpoint tokens / Primitive tokens* | Inline SVG (four layer groups + grid + brackets), labels as live text in `body-sm` | *No comment.* Proposal (the showstopper): layers start collapsed into one D; as the block scrolls into view they separate upward one by one, then brackets draw and labels fade in; scroll drives the separation on desktop, a single play on mobile | L |
| Colors (hero) | `3280:2892` | 748×526 mosaic: 11 rows × 20 tiles, 36px rounded squares in the seven semantic colours (primary, secondary, tertiary, splash 1–4), rows offset, some tiles at 50% | Pure CSS grid rendered from the token list — no assets, follows brand/theme automatically | Tej: "each of these grow and change color on hover" and (icons thread) "do the hover heatmap on colors only" → a **hover heatmap**: tiles near the pointer scale up and shift to another semantic colour, falling off with distance and easing back when the pointer leaves; idle: none needed (proposal: a faint slow shimmer so it reads as alive before hover) | S |
| Typography (hero) | `3280:2066` + texture `3280:2819` | "DRYDOCK" in the display face across three staggered rows, condensed and tall; top and bottom rows clipped and dimmed; paper grain (color-dodge 20%) | Live text in `--dd-font-family-display` (so it changes with the brand), rows clipped by the card, grain as a WebP overlay | Tej: "move up down left right, heighten and widen in a loop" → the letter rows translate on both axes and the letterforms stretch (scaleY) and widen (scaleX) on slow, offset loops; rows in alternating directions; hover pauses | M |
| Elevation (hero) | `3243:1724` + texture `3243:1749` | Paper-cut contour topography: five nested contour layers stepping through the primary surface shades with inner shadows; crumpled paper (soft-light 75%) | SVG contour paths from the Figma groups, fills bound to `surface-primary-elevation-1…5` (the graphic *is* the elevation scale), inner shadows as SVG filters, texture as WebP overlay | Tej: "can these move in like a delayed wave?" → the five contours enter one after another with a delayed wave (each layer slides/eases in from its resting offset, ~150ms stagger, outer→inner), then keep a slow breathing wave on loop with the same delay order; hover lifts the layers in sequence (growing shadow) | M–L |
| Icons (hero) | `3275:2121` | Nine columns of ten Phosphor icons (46px, light), columns vertically offset, icons at mixed opacity | Real `@phosphor-icons/react` components in a CSS grid — zero assets, already in the repo | Tej: "simple up down tickers" (and "just ticker for this one") → columns tick vertically, alternating up/down, seamless loop at slightly different speeds; hover pauses; reduced motion: static | S |
| Spacing & Sizing (hero) | — no Figma design | Proposed: nested rounded frames and rulers showing the spacing/density scale | Needs Tej's design, or approval of the proposal below | Frames expand and contract between tight → normal → loose densities in a loop, mirroring the density switcher | — |

**Components-page template (built 2026-09-09, `src/site/graphics/ComponentsHero.tsx`):** every Components hero card in Figma
("Frame 56526", 620×500) shares one base — surface-primary-elevation-2 card, corner lg, the isometric DRYDOCK illustration
(`OffsetDrydock`, 1682×989 at (-531, -302), secondary-action per the Figma binding, 50%) and the "D&S 2" grain (992×635 at
(-186, -24), color-dodge 20%) — with each page's own "Layer_1" (~520×340, centred) on top. The template is registered for all
twelve Components pages; page layers go in as `children`, positioned in card units with `cu()`.

Page layers shipped: **Buttons** (3333:3954 — hover tints the slab's top surface, primary-action-25), **Tabs & Toolbars**
(3354:3828 — an isometric ring in the Pill Tab hover token under each unselected icon on hover, icon → primary-contrast),
**Text Fields** (3357:10724 — "Captain Ahab" types itself letter by letter with an isometric caret, holds, deletes, loops; the merged
value faces were split per letter and every extrusion piece tagged, geometry measured in a browser by the generator),
**Loading** (3353:4423 — a glow travels clockwise around the seven pills on their primary-action offset strokes, eight slots so the
missing pill keeps the rhythm; Tej's "middle ring thing" has no counterpart in the vector — ask),
**Menus** (3364:3874 — interactive per Tej: hover shows a flat 2D highlight on the row (menu item hover token), click moves the raised
selection slab + ↵ there along the panel's axis, row text swaps primary-/secondary-contrast; rows shifted 22 units down the panel
so the slab fits on row 1; all clipped to the panel's top face),
**Chips** (3363:12630 — a flat 2D cursor clicks each chip's ×, the chip pops away and the rest slide up the row to close the gap,
then the cursor leaves and the chips return; the export's paths regrouped per chip by the generator — side faces find their chip by
walking up into the top face they hang from; each chip is its own svg layer animated as an HTML element),
**Snackbars / Notifications** (3372:8601 — Tej's snackbar illustration rising from below the card with a bounce, holding, dropping,
looping; its × drops it early; this card's Figma backdrop is the upright DRYDOCK (3416:4649) → `backdrop="vertical"`),
**Cards** (3360:11524 — three stacked cards, each its own layer with its own shadow; hover opens the stack: middle up one step along
the stack's direction, top up two), **Modals** (3370:7220 phone + 3371:7750 modal — real Button hovers on the two pills
(secondary-action-hover / a 10% secondary-action overlay), a hover ring behind the deselected radio, and clicking Yes / No selects it —
the dot was split out of Figma's merged Yes path and cloned for No), **Accordions** (3362:12059 — breathes like the instrument: the base
stays, the lid (top face, text, rim) rises and falls, and the dark side is the pill's own outline stacked at the live depth — nothing
scaled, no warped caps; the button's + split out of Figma's text groups so it stays put), **Tooltips** (3344:4319 — the tooltip rises
out of the info button (from the disc's centre, scaling up about its nub with an overshoot) once when the card comes into view and
whenever the button is hovered, sinks back when the pointer leaves the card; the disc shows a primary-action-25 hover tint).

**Navigation** (3356:4012 boat — Tej's mini-game "Dodge the Shipping Containers": a rules card over the graphic, Play, the pointer /
thumb steers the boat; the ocean is a seamless DRYDOCK field (`OceanField.tsx`, generated from the template illustration's seven
letters: one row per letter, touching, every row's spacing nudged to divide one 1440-unit period so the whole field wraps on a single
scroll — the illustration itself isn't periodic), flipped onto the boat's heading and scrolled with the grain as the current, with a
turbulence-displaced window under the boat as a ripple; isometric containers ride the current top-left → bottom-right; x/100 counter, three stages (34 / 33 / 33 dodges) that speed the
current and swap the palette of the containers, the pattern and the water — secondary → primary → tertiary — while the boat and grain
keep their tokens; a click inside the card pauses and a second resumes; a container never enters where it would seal the last way through (spawnPoint), so no run is unwinnable; a hit = "Wrecked at x/100" + Try Again; 100 dodges open a full-screen Modal showing the isometric navigation with a zip
download of everything needed to use it in a Drydock project (`isoNavPackage.ts`, built from the live source files); the unlock is
remembered and the rules card then offers the download + Play Again).

Remaining from the comments: fun with the density selector menu, the homepage style switcher.

Shadow clipping: sideways scrollers (`Labelled` / `Row scroll` in `src/site/content/shared.tsx`, the page tab strip) clip on both axes,
so they carry 48px of clearance with matching negative margins and `main` is `overflow-x-clip`; `scripts/audit-shadows.mjs` sweeps every
page for shadows cut by a clipping ancestor.
Figma page frames → site pages (the tab labels all read "Buttons" in the file, so identified by Tej's comments): 3341:3006
Navigation (**last** — Tej has special ideas), 3341:3569 Tabs, 3341:4914 Text Fields, 3341:6641 Menus (confirmed by screenshot), 3341:7214 Chips
(confirmed: "These × / Are × / Chips ×"), 3341:7778 Snackbars, 3341:8342 Loading; confirmed by screenshot: 3341:4236 Cards (a stack of three), 3341:5489 Modals ("Is This a
Modal?" over a phone), 3341:6069 Accordions ("Use this component accordion-ly" pill + a round +), 3341:8906 Tooltips ("Tooltip" + an info
button).

Also from the comments, for later passes (Components pages): Buttons page — a static Drydock background in primary at
low opacity; Navigation — a simple looping translate with the drydock moving (turbulence on the letters where the boat is;
his bigger idea: a dodge-the-objects boat game that unlocks the secret nav bar); Loading — a glow travelling around the
loaders' offset stroke and middle ring; Chips — animate different selections; Accordions/Menus — animate disappearing
with a stylized 2D mouse; Text Fields — a typing animation; Snackbars — a bouncy rise. Nav: "have some fun with the
density selector menu". Homepage: a fourth switcher for style (standard / paper / mist / neubrutalism).

**To review (Tej, 2026-09-09):**
- Tokens hero — content box centred, live measure line (top tick + bar follow the top sheet), wandering glass with hover parallax.
- Elevation hero — the initial stacking (bottom-first slide on enter), no natural movement at rest, hover grows each layer a step more than the one under it (1.01 → 1.09). (A stack/reverse loop was tried and reverted 2026-09-09 — Tej prefers this.)
- Text Fields hero — the typing loop (letters + isometric caret), split from Figma's merged value vector.
- Loading hero — the travelling glow on the offset strokes (1.6s per revolution, fall-off over three pills).
- Menus hero — flat hover highlight, click selects (all four rows); rows moved down a little.
- Chips hero — the cursor clearing the row and the chips returning.
- Snackbars hero — Tej's snackbar illustration with the bouncy rise.
- Cards hero — the stack opening on hover.
- Modals hero — button hovers, radio hover ring, working Yes / No selection. **Tej wants to come back to this one.**
- Accordions hero — the bellows pumped by an under-damped spring (bouncy), the + button breathing with it.
- Tooltips hero — the tooltip rising out of the info button.
- Navigation hero — the mini-game; open questions for Tej listed in the 2026-09-09 report (crate look, difficulty curve, download contents).
- Spacing & Sizing hero — the proposal (component block stepping through the real density scale, live dimension lines, pointer-x = density) with primary-shadow-lg on the frame and primary-shadow-md on the rows.

Suggested order: Icons → Colors → Typography → Tokens hero (+ jellyfish divider) → Elevation → D-Exploder → Spacing (after design).

Shipped (2026-09-09): Icons, Colors, Typography, Tokens hero + the jellyfish divider (site-wide, `WaveDivider`), Elevation (contours are surface-**secondary**-elevation-1…5 per the Figma bindings, card is surface-elevation-0), Spacing & Sizing (no Figma design — a proposal in the family: a component block whose gaps step through the brand's real density scale, measured live). Since shipped: the D-Exploder as `LayeredDBlock` (`src/site/components/LayeredDBlock.tsx`, on the homepage and at the foot of the Tokens page), and a hero for every Components page (`src/site/graphics/*Hero.tsx`, 2026-09-09; the review list above).
Icons and Colors are pure code and land in a day; Typography next; the SVG-based three need their vectors pulled
through the MCP (`get_design_context` exports the layer groups as SVG assets) and tokenised.

Assets on hand (scratchpad): screenshots of every hero (`figma_hero_*.png`, `figma_dexploder.png`) and the MCP
design contexts (`mcp-ctx-*.txt`) with the asset URLs for the vectors.
