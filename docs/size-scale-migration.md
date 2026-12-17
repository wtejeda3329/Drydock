# Size Scale Migration

Drydock's controls share one height scale (Tej, 2026-10-31). Before it, every component had its own: a `sm` chip was
42, a `sm` segmented control 48, a `sm` text field 55. This doc maps every size a product used before to the size that
keeps it looking the same on the new scale, so moving an app is a list of edits rather than a redesign.

## The Scale

| Step | Height |
|---|---|
| `2xs` | 24 |
| `xs` | 32 |
| `sm` | 40 |
| `md` | 48 |
| `lg` | 56 |
| `xl` | 64 |
| `2xl` | 72 |
| `3xl` | 80 |

- **A size is the component's outer height**, in every brand and every density. The heights are declared in
  `src/lib/controlSize.ts`; padding and line height no longer decide them.
- **Trays are their size tall and hold items one size down**, centred, with 4px of tray around them: PillTabBar,
  SegmentedControl, Toolbar. `2xs` exists for the items inside an `xs` tray.
- **Rows keep their own scale**: MenuItem (and Menu, Checkbox, Radio) and Accordion are unchanged.
- **`display`** stays a size name where a component had one (TextField, Dropdown, ClassicTab): the same display
  typography, on a step of the scale.

## How to Convert

Apply the table below to every sized component, by its size today (or the default it gets with no `size` prop). For a
person with a checkout of the Drydock repository, its scanner lists every edit:

```sh
node scripts/size-migration-scan.mjs ../your-app/src
```

The scanner and the row check below are scripts in the Drydock repository, not in the package: an agent applies the
table by hand, and leaves running them to the user. `--write` applies the edits in place; review the diff after. **Run it once per app, on code still on the old
sizes**: it cannot tell an old `sm` from a new one, so a second run would map the new sizes again. It is the table
below, applied. It can't decide a size passed as a variable (`size={x}`), which it lists to check by hand.

**Then line up every row** (Tej, 2026-11-01). The table keeps each control's look, so it keeps any mismatch the app
already had: Fleet's header came out a `lg` dropdown (56) beside `md` icon buttons (48), Dock's a 56 dropdown beside
40 buttons. Controls side by side take the same size name; that is the point of the scale. Take out hand-set heights
that used to force a match (`h-11`, `size-11`, `h-9`): a size now has a minimum, so they lose to it anyway. To find
every row that's off, run the app and point the row check at it:

```sh
node scripts/row-check.mjs http://localhost:5173 /,/map,/routers
```

It lists neighbouring controls of different heights and any control drawn off its declared size, at three widths.
`--state <file>` passes a Playwright storage state for an app behind a sign-in. A flagged pair can be fine: text-only
tabs beside a button, or a header region whose height changes at a breakpoint. Look before you change it.

## Component by Component

Old size and height → new size and height. A size not listed is unchanged.

| Component | xs | sm | md | lg | display | No `size` today |
|---|---|---|---|---|---|---|
| Button, IconButton | 30 → `xs` 32 | 44 → `sm` 40 | 48 → `md` 48 | 64 → `xl` 64 | | `md`, unchanged |
| Toolbar items (if sized) | 30 → `xs` | 44 → `sm` | 48 → `md` | 64 → `xl` | | from the toolbar |
| Chip, FilterRow | 28 → `xs` 32 | 42 → `sm` 40 | 56 → `lg` 56 | 70 → `2xl` 72 | | `md` → write `lg` |
| PillTabBar (ToolTabBar before 2026-12-09) | 50 → `md` 48 | 64 → `lg` 56 | 72 → `xl` 64 | 88 → `3xl` 80 | | `lg` → write `3xl` |
| PillTab (ToolTab) inside it (if sized) | 42 → `sm` 40 | 48 → `md` 48 | 56 → `lg` 56 | 72 → `2xl` 72 | | from the bar |
| SegmentedControl | | 48 → `lg` 56, or `md` + `flush` 48 | 72 → `xl` 64 | 88 → `3xl` 80 | | `md` → write `xl` |
| Toolbar | 38 → `sm` 40 | 52 → `md` 48 | 64 → `lg` 56 | 80 → `2xl` 72 | | `sm` → write `md` |
| ClassicTabBar, ClassicTab | | 56 → `lg` 56 | 62 → `xl` 64 | 68 → `2xl` 72 | 74 → `display` 80 | `sm` → write `lg` |
| SearchBar | | 36 → `xs` 32 | 42 → `sm` 40 | 48 → `md` 48 | | `md` → write `sm` |
| TextField | | 55 → `lg` 56 | 58 → `lg` 56 | 61 → `xl` 64 | 76 → `display` 72 | `md` → write `lg` |
| Dropdown | | 55 → `lg` 56 | 58 → `lg` 56 | 61 → `xl` 64 | 76 → `display` 72 | `sm` → write `lg` |
| VerificationCode | | 48 → `md` 48 | 64 → `xl` 64 | 84 → `3xl` 80 | | `md` → write `xl` |
| Stepper, StepperPill | | 44 → `sm` 40 | 58 → `lg` 56 | | | `md` → write `lg` |

Notes:

- **Trays map by their items.** A PillTabBar's tabs, a SegmentedControl's segments and a Toolbar's tools keep the
  size they had; only the tray around them is slimmer (4px of inset where it used to be 8, or none on the old `sm`
  segmented control, which is why that one grows from 48 to 56). To keep the old `sm`'s flush look at its 48, write
  `size="md" flush` instead: the segments fill the control edge to edge, at any size.
- **TextField and Dropdown's three old sizes were three pixels apart** (55 / 58 / 61), so the old `sm` and `md` both
  land on `lg`. The old `sm` keeps its height and takes the old `md`'s text, one step larger.
- **Display sizes differed by brand before** (the Drydock brand's display face made them 86–88). They are one height
  in every brand now.
- **Vertical PillTabBars are unchanged**: their tiles are their own squares, not on the scale.
- **Drydock's own pieces already moved**: SideNav's items are `2xl` tabs and its toggle an `xl` button, TopNav and
  NavSideDrawer links take the `lg` classic tab, and a menu's search bar takes the old bar of its size.

## Mobile

The breakpoint tokens shrink spacing on phones by roughly a quarter to a third (`md` 16 → 12, `sm` 12 → 8) and shrink
type about as much (`body` 16 → 12). Before the scale, a control built from padding and line height shrank with
them, by about as much. Button was the exception, with heights already declared.

Now every control holds its height on a phone, while its text and side padding still shrink with the tokens. Two
effects:

- **Touch targets get better on the screens that need them.** A `sm` control is 40 on a phone too, where a padded
  one used to come out smaller.
- **The large sizes stay large.** An `xl` to `3xl` control (64 to 80) is as tall on a phone as on a desktop, so hero
  pieces may want a smaller size on a narrow screen, chosen per page.

If phones should get their own scale, the place for it is Figma: control heights as variables in the Breakpoint
collection (Desktop and Mobile modes), exported like every other token. `src/lib/controlSize.ts` is the one file that
would read them. One constraint: each step must stay 8px apart in both modes, or a tray's items (one step down) no
longer leave 4px of tray around them.

## Apps

Counts from the scanner on 2026-10-31, before any app moved:

| App | To change | Already right | Check by hand |
|---|---|---|---|
| CombJelly Fleet | 14 | 19 | 0 |
| combjelly.io | 35 | 34 | 0 |
| Dock | 23 | 45 | 0 |
| CombJelly portal | 6 | 40 | 0 |
| drydock.design | 58 | 62 | 10 |

**Converted 2026-10-31**, each on a `drydock-0.4` branch that waits for this release: Fleet, combjelly.io, Dock and
the portal; drydock.design moved on Drydock's own `main`. After the release, in each app: `npm install`, commit the
lock, merge the branch.

Dock's editor toolbars were `xs` bars (50 tall, 42 tabs). Tej wanted them to keep their size, so they are `md` (48, 40
tabs), the nearest step.
