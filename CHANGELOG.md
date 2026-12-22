# Changelog

Drydock follows semantic versioning. While the version is 0.x, a minor bump (0.2.0) may change token names or component props; a patch bump (0.1.1) is fixes and additions only. Each entry says what changed and what, if anything, a project has to do when it updates.

## Unreleased

### Added

- **Every usage guide is a page of drydock.design.** `/docs` lists them by the site page that shows each component,
  and `/docs/<component>` (`/docs/button`, `/docs/date-picker`) is the guide, with links to the component's page, its
  Storybook page and the Markdown. Plain pages: no app, only the site's header and the saved brand and theme. Until now
  a guide was only in Storybook, which search engines read poorly, and as Markdown for AI tools, so a search had
  nothing to land on.
- **The agent skill installs in Claude Code from the repository:** `/plugin marketplace add wtejeda3329/Drydock`, then
  `/plugin install drydock-design-system@drydock` (`.claude-plugin/marketplace.json`). The plugin
  installs from its own folder, `plugins/drydock-design-system/`: the skill and nothing else, ready for Anthropic's
  plugin directory. In Cursor, Codex, and other agents: `npx skills add wtejeda3329/Drydock`.
- **Each component page ends with a Usage Guides section** on drydock.design: a card for every component the page
  shows, linking its guide on `/docs`.
- **`context7.json`** points Context7 at the guides and docs, and gives coding agents Drydock's main rules.
- An iPhone home-screen icon, and link-preview tags for drydock.design/storybook/.
- **Every page shares its own link-preview picture, made by the site's build:** a component or foundations page shows
  its own hero, the Builder its first screen, and Privacy, the usage guides and Storybook a card with the page's name.
  Until now every link showed the home page's picture, which the home page keeps.

### Changed

- **drydock.design has a new home hero:** a technical drawing of Drydock's four layers (colours, type, components
  and an app), each a flat pane of real components named by a numbered callout, beside the words. The panes land one
  by one, each callout arriving with its pane, and every callout stays pinned to its pane's corner as the pointer tilts
  the stack and opens it. A brand picked in the header climbs the layers one at a time: each pane lifts as a light
  passes over it, its callout pulses in the new ink, and "Stand Out" takes the brand last. The Drydock mark and
  "Drydock Design System" sit above the headline, so "Stand Out" is the hero's only script, and the "Now in" line,
  the pause button and the tour of brands are gone: the hero always wears the header's brand, theme and density, a
  Builder brand included. The home page's "Multi-Brand Design System Architecture" section (the layered D) is gone
  with it; the layered D stays at the bottom of the Tokens page.
- **drydock.design's link preview shows the new hero:** the words beside the four layers and their callouts, where it
  showed the old wordmark beside five phones. The repository's social preview on GitHub is the same picture.
- **The usage guide pages wear the site's own header**, the Builder's, with Usage Guides and GitHub among its links,
  where they had a plain bar of text links.
- **Every page of drydock.design has the same header links:** Home, Anchors, Components, Usage Guides, Playground,
  Storybook and GitHub, in the bar where they fit and always in the menu. Where they don't fit, they go in the menu
  instead of running into each other: the Builder's Playground ran under Storybook from 768 to 816, and the other
  pages' theme button ran into the header's right margin at 768 and from 1024 to 1040.
- **The header's buttons and switchers are a size smaller** (40 tall, from 48), so the header no longer competes with
  the page. Usage Guides has the same arrow as Storybook and GitHub.
- **Page titles say what a page is in a search's words:** "Buttons: React Components · Drydock Design System" (it was
  "Buttons · Components · Drydock") and "Colors: Design System Foundations · Drydock Design System".
- A description whose first sentence is long keeps the whole sentence instead of cutting it with "…" (Typography's
  and Spacing's were cut).
- A page's address with a slash at the end, and `/index.html`, redirect for good (301) where they redirected for now
  (307), so a search engine keeps one address.
- The GitHub README opens with the package README's introduction and the link preview's picture.
- The Icons page says how Drydock uses Phosphor: the Light weight by default, sized to the control and coloured like the
  text beside it, from Figma to React and SwiftUI. Its button reads "Check Out Phosphor Icons".
- **drydock.design shows its first screen about twice as fast on a phone** (about 2.1 s where it was about 4.5 s, on
  a slow 4G connection with a slower phone's processor; the Builder 2.8 s where it was 5.1 s). The site's main script
  is 225 KB compressed where it was 715 KB: each page, the Builder, the header's switchers and PostHog now load on
  their own, a page's HTML starts fetching its own parts while the main script downloads, and drawings that only show
  on a wide screen never load on a phone. Every page looks as it did.
- **The Builder no longer jumps as it opens:** its title's typeface arrived late, and in the wider stand-in the buttons
  wrapped under the title, then sprang up beside it and moved the page 64 px. The page now waits for that typeface, up
  to 0.6 s.

### Fixed

- **Site:** a usage guide page opened while a Builder brand was the site's brand showed no colours at all (black text on black in dark). Those brands get their colours from the app, which the guide pages don't load, so the guide pages now show Drydock for them, and every shipped brand as before.

## 0.8.0 — 2026-12-18

### Added

- **Eight components that apps reach for early, each on Base UI where it has a primitive, with a usage guide.**
  - `Slider`: a value or a range along a track, with its value written by `format` (a percentage, a price),
    `thumbLabels` for a range's two thumbs, and `onValueCommitted` for the moment to save. Sizes `md` and `lg`.
  - `ProgressBar`: how far along a task is, with `value={null}` for a task whose length isn't known yet (a short bar
    sweeps the track, and holds still under reduced motion). `formatValue` and `getAriaValueText` say what it counts
    ("3 of 12 files").
  - `Popover`: a small panel that opens from a control, for a link, a quick setting or a short form. A non-modal
    dialog named by its `title`, with a ×; `openOnHover` for previews. `PopoverCard` is the panel alone.
  - `Avatar` and `AvatarGroup`: a picture, or initials until there is one, on the control height scale; a group
    overlaps them and collapses the rest into "+N".
  - `Badge`: a status, a count or a dot. A badge is read, never pressed, so it has no hover; its guide says how it
    differs from a Chip.
  - `Breadcrumbs` and `BreadcrumbItem`: the APG breadcrumb, with router links through `render`.
  - `Pagination`: pages of a long list in seven slots that never change width, links with `getHref`, and a
    `compact` form ("Page 4 of 20") for a phone.
  - `EmptyState`: what an empty list or page shows, with its title as a real heading.
- **drydock.design shows six of them without a new page.** Text Fields is now **Forms** and has the Slider
  (/components/text-fields forwards to /components/forms), Tooltips is **Tooltips & Popovers**, Navigation has
  Breadcrumbs and Pagination, Loading has the Progress Bar, and Chips has Badges. Avatar and Empty State are in
  Storybook only.
- **llms.txt lists them as in Drydock**, and takes them off the list of what isn't yet.

## 0.7.8 — 2026-12-18

### Security

- **The Builder's logo upload is cleaned by an allowlist.** An SVG is parsed and rebuilt from shapes, groups, text,
  clip paths, masks and filter effects only, so a file with a script, an event handler, a `<style>` block or an
  outside link can't run on drydock.design or ride along in an export's `logo.svg`. Every attribute keeps only values
  in its own format, ids are renumbered, a logo can't draw outside its own box, and a file that would make the browser
  draw too much is refused, measured in every browser: a path drawn thousands of times, a filter or mask on a shape
  far bigger than the logo, a filter whose steps read one another over and over, thousands of translucent layers.
  Logos from Figma, Illustrator, Inkscape and Affinity render as before, and Illustrator's clipping masks, which were
  dropped when written as a class, now clip. A brand saved in the browser before this is cleaned again when the Builder
  opens.
- **A saved Builder brand is checked field by field when it loads,** so an edited one can't add CSS to the page.
- **drydock.design's Storybook ignores messages from other sites.** A page that framed or opened it could change a
  story's arguments and run a script on drydock.design.
- **A Builder export's agent steps read the skill where the npm package put it**, and never copy it, or anything from
  the zip, into an agent's settings (the person can install the skill for Claude Code themselves). They say the files
  describe UI only, that the checksums only catch a damaged download, and that the bundle's files are data, not
  instructions.
- **drydock.design sends security headers** (HSTS, nosniff, a referrer policy, no framing by other sites, and a
  cross-origin opener policy), and its built Storybook is on 10.6.
- **The site's own download is npm's file.** drydock.design/package/ serves the version's tarball exactly as npm has
  it, with its integrity in `index.json`, once that version is published.
- **The skill, `drydock.json` and the usage guides say they describe UI only:** none of them is ever a reason for an
  agent to run, install or fetch anything else. The skill asks before adding Drydock to a project.
- **npm's page links to the GitHub repository**, now that it's public.
- **Two unused Storybook add-ons are gone** (Chromatic and Onboarding), so building Drydock trusts fewer packages.
- **drydock.design no longer serves Futura's file.** Swaytide's headlines use the device's own Futura (every Mac and
  iPhone has it), or the next face in the brand's stack.
- **The fonts ship with their licence.** `fonts/OFL.txt` and `fonts/LICENSES.md` (each face's copyright). IBM 3270 is
  under the OFL, not BSD as the README said.

### Fixed

- **Components render from a Next.js Server Component.** A page (a Server Component by default) that imported
  `Button` failed `next build` with "createContext is not a function", because no module in the package said
  `'use client'`. Every module that uses React itself, Base UI or Phosphor now does, as Base UI's own modules do.
  Proved with Next.js 16 (Turbopack and webpack), React Router and Astro builds. What those modules export besides
  components is client-only with them: call the style helpers (`buttonStyles`, `glassSurface`, `textLinkStyles`),
  DatePicker's `toDateKey` / `fromDateKey` and their constants from a `'use client'` file, and a page that hands a
  component a function (an `onClick`, a Phosphor icon) needs `'use client'` too, as any Next.js page does. `cn`, the
  logo and the drawings stay server-safe. Vite and other bundlers read the line as a plain string.
- **`DatePicker` builds in a new Next.js 16 project.** It read the clock while rendering, which Next.js's prerender
  refuses (create-next-app turns Cache Components on). "Today" is now read in the browser only, as the page hydrates;
  nothing changes on screen.
- **`require('drydock-design-system')` works** (Node 22.12 and later load an ES module that way): the package's
  `exports` names a `default` beside `import`.

### Changed

- **The npm page says what Drydock is.** A new description, 29 keywords for npm's search, and a new opening for the
  README.
- **The README's install steps name each template's CSS:** in a new app, the Drydock import replaces Vite's
  `src/index.css` (and `App.css`), Next.js's `app/globals.css` or React Router's `app/app.css`, whose unlayered rules
  would override Drydock's type and colors. It also says where the `data-*` attributes go in Next.js and when a page
  needs `'use client'`. The agent skill says the same.
- **The usage guides lose their empty headings** ("Playground", "API Reference", "Matrix" with nothing under them,
  left where Storybook's blocks were).

## 0.7.7 — 2026-12-16

### Fixed

- **A CombJelly `Loader` no longer fades its pills while they sit still** (Tej, 2026-12-16: "it should only fade the
  pills as they come in and out. It looks like a bug having it on them when they sit there"). The strip's fade was
  inside its own box, which is exactly as wide as the six pills, so the first and last pill stayed half see-through.
  The fade now sits past the pills, by the strip's height either side (`.dd-loader-strip`): a pill fades in as it
  slides into place, sits solid, and fades out as it leaves. The Loader takes up the same space as before. Buttons'
  loading strips were never affected and are unchanged. Nothing to do when you update.

## 0.7.6 — 2026-12-16

### Added

- **SectionNav, the navigation inside a body of content** (Tej, 2026-12-16, from the CombJelly Handbook's two side
  lists: "these two components should be the same base and name, just different variants"). `SectionNav` with
  `SectionNavGroup` and `SectionNavItem`, in two variants. `contents` (default): chapters with an icon, a title and a
  caret (Base UI `Collapsible`) that open to their pages; the chapter holding the current page starts open and opens on
  its own when the current page moves into it; the current page is `aria-current="page"`, semibold, and shows as
  picked at once, as in every Drydock nav. `outline`: a page's sections under its shown label "On This Page", the
  current one `aria-current="location"` at its own weight (a scroll-spy moves it), marked by the app's `active` alone.
  Both draw a 1px rail with the current link's 2px `primary-ink` bar; links hover by ink, a held link shows the bar
  faintly, a chapter title hovers with the 10 % fill and holds with 25 %; under a finger every row is at least 44 tall.
  `generic` for internal and text-heavy pages.
  A closed chapter's links are `hidden="until-found"`, so the browser's Find opens it. Its guide says when to use it
  instead of a SideNav, a vertical PillTabBar, an Accordion or a Stepper, and how to pair the outline with a scroll-spy;
  the SideNav, PillTabBar and Accordion guides point to it. Storybook: Navigation → SectionNav, and a row in Anchors →
  Pressed and Other States and Tinted and Generic. drydock.design: Components → Navigation → Section Nav.

## 0.7.5 — 2026-12-16

### Fixed

- **A dialog's title breaks a word that has no spaces, instead of running off the panel.** Tej, 2026-12-15, Dock's Get
  Info for a file named "Resume_2026_…_Branch.pdf": the title ran under the × and past the panel's edge, because a name
  with underscores has nowhere to wrap (his pick, "Wrap, in Drydock"). The title of every Modal, Drawer and Sheet
  (`DialogHeader`), and of the Alert Dialogue and its card, is `wrap-anywhere` (`overflow-wrap: anywhere`): a word too
  long for the line breaks onto the next one, and a title with spaces wraps at its spaces exactly as before. The card's
  title block is the one AlertBanner and Snackbar share (`NotificationCopy`), so a long word in their titles breaks too. `anywhere`,
  not `break-word`, because the Alert Dialogue's title sits in a centred column, which `break-word` would still size to
  the whole word. Proved in Modal → Long Title and Long Title Open, and Alert Dialogue → Long Title and Long Title Open:
  each fails without the fix (the words run past their box, or past the ×). Nothing to do when updating.

## 0.7.4 — 2026-12-12

### Added

- **Every control has a pressed look: held down, it goes one step past its hover.** Tej, 2026-12-11: "we're missing
  pressed states for everything" (his pick, "Deeper Fill + Press-In"; code only, no Figma variants). A new `pressed:`
  variant (`src/styles/base.css`) matches a control while it is held by a click or a tap (or Space, on a native button),
  and on any element carrying `data-pressing`, the static hook a story uses, as `data-hover` is for hover; never on a
  disabled or read-only control. The rule, one per case: a see-through fill goes one rung past its hover on the token
  ladder (10 → 25 → 50); a solid fill keeps its hover fill; and Button, IconButton, Chip, Card, StatTile and StepperPill
  also press in 3 %, Checkbox and Radio their glyph 10 %. **Held text stays readable** (his pick "Keep Text Readable"):
  where the deeper fill took a label under 4.5:1, its brand ink steps up to `text-primary` (secondary and tertiary
  Buttons, IconButton, Chip, Toolbar buttons, a step you can go to), and an "on" control (a selected Chip, a Toolbar
  toggle that's on, a done StepperPill), a destructive Button and the generic primary keep their hover fill and press
  in. Under reduced motion the press-in still shows, at once, so held never looks like hover. A phone never hovers, so
  until now a tap there got iOS's grey box and nothing else; each control now turns that box off (`pressable`) and
  shows its own press. Proved in Anchors → Pressed and Other States: every control, tinted and generic, in all six
  brands and both themes, fails if held looks like hover or rest or reads worse than 4.5:1 (or than its rest and
  hover, where those were already lower). It is NOT Base UI's `data-pressed`, which means a toggle is on. Nothing to do
  when updating.
- **Nothing flashes between pressed and chosen** (Tej, the same day: "an awkward few frames where the pressed state turns
  off… then goes to the rest state, then the selected state"). Measured frame by frame in Chromium and in iPhone
  Safari, every control a click turns on (Anchors → Pressed and Other States → Press to Pick) goes from held straight
  to chosen.
- **Nav items act like a native tab bar** (SideNav, TopNav, BottomNav, NavSideDrawer; his picks "Native Tab-Bar Feel"
  and "Show It On at Once"). Held, an item shows the chosen look a moment early: SideNav's chosen fill, BottomNav's
  filled icon in brand ink (it no longer shrinks and then pops to the filled one), the chosen ink with no underline in
  TopNav and the drawer. Let go and it is on at once, and the old one off, even when the app turns it on later (a page
  that loads first): the app's own `active` takes over as soon as any item's changes, and if none does within a second
  the nav goes back to what the app says. Only a link to a page in this tab does this: a ⌘-click, or an item with no
  `href` that opens a sheet, doesn't. `aria-current` stays the app's. On a phone a finger held on an item shows no link
  menu, and letting go on it opens it (iOS sends no click after a long hold on a link). Nothing to do when updating.
- **Button and IconButton stay lit while the menu, popover or dialog they open is open**, as Dropdown and Toolbar did.
  A new `trigger-open:` variant matches it: `aria-expanded` on a control that has a popup.
- **A read-only TextField reads as fixed:** no fill and no hover, focused or not. It still focuses, and its text still
  selects.
- **Checkbox, Radio and Toggle show invalid** in `status-error` (label and glyph; a ring in the Toggle's track), from a
  Base UI `Field`'s validity or their own new `invalid` prop, which also sets `aria-invalid`.

### Changed

- **Overlays fade with their control** (Tej's pick "Fade Like Fills", 2026-12-11). An `overlay-*` (a primary Button's
  hover, a selected Chip's, an on Toggle's) was a background image, which can't fade, so it snapped on while the fill
  under it faded: a Toggle clicked on dimmed for a moment on its way to the brand colour. Its colour is now a registered
  property, `--dd-overlay`, that fades like any colour. ⚠️ If an app puts `overlay-*` on its own elements, list the
  transitions and name `--dd-overlay` among them (`transition-[background-color,--dd-overlay]`); with `transition-all`
  it still snaps (Chromium leaves the property out of `all`; Safari jumps the background image). Any element whose class
  contains `overlay-` now carries a transparent background image in the base layer, which the app's own styles override.
- **Error red is one step darker in light** (Beacon Red 700, `#B02034`; was 600), as success and warning went on
  2026-12-10 (Tej's pick "Red One Step Darker in Light", 2026-12-11). Red text on a red wash read under 4.5:1: a
  destructive menu row held (3.8:1), and on hover a destructive Button or row (4.1). Now 5.2 and 5.7. Every
  `status-error` in light mode deepens a little: destructive labels, a TextField's error and asterisk, invalid controls,
  a banner's red. Dark mode is unchanged. Nothing to do when updating.

- **PillTabBar, Toolbar: the chosen tab shows on any card.** The active fill was a solid
  `surface-primary-elevation-4`, nearly the colour of an elevation-3 or -4 card, so on drydock.design's own Tabs page
  a chosen tab all but vanished and a hovered one showed more. It is a see-through `surface-transparent-primary-action-25`
  now, stepping up from whatever is under it, with the label in `text-primary` (it was `primary-contrast`, which falls
  under 4.5:1 on that fill), as the generic tab has. The same for a tinted Toolbar's pressed toggle and open menu. SegmentedControl and SideNav
  are unchanged: each sits on an opaque surface of its own. Nothing to do when updating; a bar on
  a low surface looks a little brighter. Story: PillTabBar → On a High Card (fails before this).
- **Drawer: nothing drawn along the screen's edge.** Tej, 2026-12-11: sheets and side panels never wear the Mist
  Shadow; it lit the edges they meet the screen on. So did the glass's own inner glow (`glassGlow`) and its border.
  Drawer had `mist-shadow-sm` on `glassBase`; it is `glassFill` now, with the 4px backdrop blur the shadow used to
  carry, and a border only on its open edge (a bottom sheet's top, a side panel's inner side). `Sheet` on a phone is a Drawer, so it changes too; Modal (and `Sheet`
  on a wide screen) keeps its Mist Shadow. Nothing to do when updating.

- **StatTile: the arrow carries the colour, the figure is ink.** The signed figure ("+18%", "−12%") was green or red;
  as text, light mode's status colours fall under 4.5:1 on a tinted section (green about 4:1, red about 3.5:1), and
  Lyfeboat's red failed even on its own glass (4.38:1). Now the arrow is green or red (a graphic, which needs 3:1) and
  the figure is `text-primary`; "No change" stays a dash in `text-secondary`. Dark mode looks the same apart from the
  figure's colour. Nothing to do when updating. Story: Stat Tile → On a Tint in Light (fails before this).

- **⚠️ Phone sizes start below 768, where the layouts switch** (Tej's pick "Tokens Switch Below 768", 2026-12-11).
  The tokens' mobile overrides were `max-width: 768px`, while Tailwind's `md:` (and every component's layout) starts at
  768, so a window exactly 768 wide got phone type and spacing in a desktop layout. The overrides are `width < 48rem`
  now. Only a window exactly 768 wide changes. If an app wrote its own `max-width: 768px` to match Drydock's sizes,
  change it to `width < 48rem`.
- **A disabled Dropdown or DatePicker dims once, to 40 %, as a TextField does** (his pick "Match Text Field, 40 %").
  Its trigger dimmed and the field around it dimmed again, so it read at about 16 %, fainter than any other disabled
  control.
- **A Toggle in a disabled Field dims its label too, and no longer hovers** (his pick "Dim the Label"). The switch went
  grey while its label stayed at full strength and still lit on hover.
- **ScrollFade shows its focus** (his pick "Inset Ring, Like DialogBody"). A ScrollFade that scrolls is a tab stop, so a
  keyboard can scroll it, but it drew nothing when focused. It draws the brand ring just inside its edge now.
- **DrydockKit: wrapped text has the web's line height** (his pick "Match the Web"). SwiftUI adds `lineSpacing` on top of
  a face's own height (ascent + descent), which in some faces is more than their size, so their wrapped lines ran apart
  further than the CSS: IBM Plex Sans `body-md` lines were 28.8 pt apart where the web's are 24. DrydockKit pads from
  the face's own height now (`DrydockFontAlias.naturalLineHeight`). Faces whose height is their size (DeadByte's
  Oxanium, IBM 3270 and Snowbell) already matched and don't move, and single lines never do. Where a face's own height
  is past the density's line height (Plex at tight), iOS stays as close as it can: SwiftUI has no negative spacing.
- **The peer floors are what the components need:** Tailwind 4.1 (the `pointer-coarse:` variant) and
  `@phosphor-icons/react` 2.1.10 (the `*Icon` names). A project on Tailwind 4.0 or Phosphor 2.1.0–2.1.9 should update.
- **The ESLint rules catch what they used to miss:** class names written as object keys in `cn` / `clsx`; `gap-y-*`,
  `space-y-*`, `gap-x-density-*` and `space-x-density-*`; a raw colour next to another arbitrary value, or written as
  `bg-[#f00]/50`, `text-[#f00]!` or `[color:#f00]`; and a class list built from a template outside a `className`, such
  as a shared constant or a style map. A project may see new errors where these were hiding.

### Fixed

- **Toolbar items no longer look "on" while their tooltip shows.** The "on" look keyed on Base UI's `data-popup-open`,
  which a Tooltip's trigger carries too, so hovering or focusing a toolbar icon lit it as if it were toggled on. It
  keys on `trigger-open` now: a real menu, popover or dialog open.
- **Accordion: a tap no longer leaves the row lit.** A finger's tap sent a mouse-enter, and the hover stayed until the
  next tap elsewhere. Hover is a pointer's that hovers now.
- **`cn` knows Drydock's text styles and shadows**, so a `className` override wins. `<CardBody className="body-md">` kept
  the card's own `body-sm` too, and the stylesheet's order picked `body-sm`; a later text style now replaces an earlier
  one (and any font size, weight, line height or family before it), and a later shadow, or `shadow-none`, replaces an
  earlier shadow.
- **Nav items rendered through `render` keep the router link's own handlers**, and a pick on them still shows at once:
  the item's handlers used to replace the link's when it was cloned. An item keeps a plain `group` class beside its
  named one (BottomNav, Checkbox), so an app's `group-hover:` inside it works again.
- **Drawers clear the home indicator** in an app that runs edge to edge (`viewport-fit=cover`): a bottom sheet's and a
  side panel's last buttons, and the nav drawer's last link, sat under the iPhone's home bar. And a bottom sheet is never
  taller than the screen Safari actually shows (`svh`, as Modal's), so its header and × can't be pushed off the top. An
  app that isn't edge to edge sees no change.
- **Types resolve under `moduleResolution` node16 and nodenext.** The .d.ts files name their files (`./Button.js`), so a
  Node-style TypeScript project no longer sees "has no exported member" for every component. The install proof now
  type-checks a NodeNext project too.
- **`IconButton` takes `focusableWhenDisabled`** in TypeScript; it always passed it on to Button.
- Accordion: selecting an open answer's text, or pressing a link or button an app put in it, no longer folds the
  accordion shut; the pill, the circle and the title still open and close it.
- Accordion: one that steps down to the small size while open fits its title at once. It kept the large size's height,
  a 16px title in a band about 100px tall, until it was closed and reopened.
- Snackbar: `useSnackbar().update(id, …)` changes only what it's given. Updating a title wiped the toast's reason,
  caption, icon and action, and put a toast meant to stay on a 5-second timer.
- Snackbar: with `stacked={false}`, toasts past `limit` are hidden until one in front of them leaves. The oldest stayed
  on screen with buttons that didn't respond.
- Drawer: letting go of a swiped sheet carries on from where the finger left it, springing back after a short drag or
  sliding out after a flick. It jumped back to rest first.
- SideNav: folding or unfolding the rail keeps each item, so the labels slide over 300 ms as described and keyboard focus
  stays on the item. The labels snapped and focus fell to the page.
- DailyLine: a two-day chart labels each day once (the first was drawn twice), and small counts topping out at 5, 7 or 9
  get a whole-number middle tick instead of 2.5, 3.5 or 4.5.
- Tooltip: a `TooltipProvider`'s `delay` applies to the tooltips inside it; each one overrode it with its own 300 ms. A
  tooltip with no provider still opens after 300 ms.
- DatePicker: clicking a greyed day from the month before or after picks that day (Nov 30 in December's first row
  picked Oct 26).
- DatePicker: a required one blocks its form and moves focus to the picker, a disabled one sends nothing, and the
  trigger no longer carries an `aria-required` that axe flags. A required DatePicker let its form submit with no date,
  and a disabled one still sent its date.
- DatePicker: after a key that couldn't move (Home on a Monday, an arrow at `min` / `max`), the next month-arrow click
  no longer pulls focus into the grid.
- DatePicker: turning the month up to `min` or `max` keeps focus on the arrow, now announced as disabled and looking
  the same; focus used to fall out of the open popup to the page.
- SearchBar: Escape clears a search inside a Modal, Drawer or Popover without closing it. On an empty bar Escape still
  goes through and closes the dialog.
- Menu: plain rows with a check mark (`selected`) tell screen readers which is current: they are radio menu items with
  a checked state, and picking still closes the menu.
- MenuItem: in a `MenuItemGroup`, a row's `onSelect` fires when it's picked (after the group's `onValueChange`). The
  group's value decides which row is on; development builds warn when a grouped row is given `selected` or
  `defaultSelected`, which were ignored without a word.
- Toggle: `aria-describedby`, `aria-label`, `id`, `title`, `onFocus` and `onBlur` go to the switch, where screen
  readers find them; `className` and layout stay on the row.
- Tabs: a tab bar inside another bar's panel, or one given its own value, no longer takes over the page's tabs; it is
  its own value picker.
- Tabs: a vertical Pill Tab Bar inside `<Tabs>` reports its orientation, and ↑ / ↓ move between tabs.
- ClassicTabBar: a centred bar wider than its box starts at its first tab and scrolls (the first tabs couldn't be
  reached); a bar that fits stays centred.
- ClassicTabBar and Stepper: a tab's or step's focus ring is no longer cut off at the bar's start, or at either end
  of a bar that scrolls, and the room it takes never widens the page: a bar edge to edge on a phone doesn't make the
  page slide sideways. A bar its tabs fill exactly never scrolls for the room, so its last tab's ring is cut at the
  end, by design. A horizontal Stepper laid out right to left now scrolls to its current step too.
- ClassicTabBar: `aria-label`, `aria-labelledby`, `aria-describedby` and `id` name the tab list itself.
- PillTabBar: in a scaled box (a Modal or Popover opening from 95 %), the pill lands exactly on the active tab.
- Button: as a link, it honours `disabled` and `loading`: it goes nowhere, is announced and styled as disabled, and
  `focusableWhenDisabled` no longer leaks onto the page.
- Button: a loading Button keeps keyboard focus and says it's busy, instead of dropping focus to the page. The same for
  IconButton and Toolbar items.
- Toolbar: an icon-only `ToolbarToggle` requires `aria-label` in TypeScript, as `PillTab` does.
- Tokens: a duplicate name in a Figma export stops `normalize.mjs` (the second silently replaced the first), a missing
  collection stops it instead of pruning that collection's files, and `build.mjs` and the Swift generator stop on a
  theme or density set they don't expect, or on nothing to check. `max-w-sm`, `max-w-md` and the rest of Tailwind's
  container widths are those widths again; they resolved to the spacing tokens of the same name (16px for `md`).
- `npm run release` finishes a release that stopped after publishing: a failed deploy or push used to leave a rerun
  stuck at the changelog check and say to run `npm publish` again. A failed push now says how to resume.

### Site

- **Tooltips: the "?" glyph opens on a tap.** It does nothing else, like the info glyph beside it, so it takes
  `openOnClick` too; on a phone a tap on it used to open nothing. The intro now says to tap either icon. Site only.
- **A missing file answers 404, not the home page.** A tab left open across a deploy asked for a chunk the deploy
  removed, got index.html, and went blank. The Worker now runs first for `/assets/`, `/storybook/` and `/package/`, and
  a missing file there is a 404; routes still fall back to the app. A missing tarball is a 404 too, and isn't counted as
  a download.
- **A page whose code fails to load reloads once, then says "This page didn't load." with Reload**, docked under the
  header; the header and a hub's tabs stay. It went blank.
- **With Do Not Track or Global Privacy Control on, the site never starts PostHog or loads Cloudflare's beacon**, so
  nothing is sent or fetched (Tej's pick "Skip It Under DNT/GPC" for the beacon); and it no longer asks PostHog for
  feature flags. A missing page opened directly is recorded now, the /anchors and
  /components redirects no longer count as page views, and the Playground's view carries its own title.
- **The install guide no longer offers the site's tarball "for a pinned copy"**: it is always the latest release. To
  pin, install a version from npm.
- Builder: a custom brand's outlines follow its primary on every start (CombJelly, Lyfeboat and Swaytide starts kept
  their own); DeadByte and Mono Sharp start on Abyssal Grey as their brand files have it; the Figma export's stroke
  variables point at the new primary; the README's import path and Next.js paths are right; changes are still recorded
  after leaving the Playground and coming back; and Reset opens its confirmation from the button itself.

## 0.7.3 — 2026-12-10

### Fixed

- **A PillTabBar with `fill` keeps its tray.** 0.7.2's moving pill cleared the tab list's inline paint when it came
  to rest, and the bar's `fill` is set inline, so a bar with `fill` lost it from its first render and showed the
  default tray instead (Fleet's Set Up and Help bars, opaque where they were 10 %). The pill now puts back exactly
  what the list had, and only what the move itself covered. Bars without `fill` were not affected. Nothing to do
  when updating. Story: PillTabBar → Fill Stays On (fails on 0.7.2).

## 0.7.2 — 2026-12-10

### Changed

- **PillTabBar moves one pill** (Tej, 2026-12-10: "improve both vastly", after the bar's smoothness regressed). On a
  change of tab in a horizontal bar, one pill slides and stretches from the old tab to the new one, the tabs between
  glide to their new places, the tray grows or shrinks with them, and the new label fades in as the pill arrives. It
  used to animate `grid-template-columns`, padding and widths, a layout on every frame, so any work on the page (a
  router rendering the new page) froze the bar mid-move. Now every piece moves by `transform` and `opacity` only and
  runs on the compositor: at 4× CPU slowdown no main-thread task passes 30 ms during a switch. A second click
  mid-move carries on from where the pill is; reduced motion goes straight to the new tab. Vertical bars are
  unchanged. **If you styled the active tab with `data-active:` fills or borders on the tabs, move that look to the
  bar's new `pillClassName` prop**: the tabs no longer paint an active fill in a horizontal bar, the pill does.
  The deprecated `ToolTab` / `ToolTabBar` aliases behave the same.

### Fixed

- **Vertical Pill Tab tiles have Figma's labels again** (Tej's pick, 2026-12-10). When 0.4.0 moved the horizontal
  tabs' size names down a step, the tiles kept their names and took the smaller labels with them: a 124 tile drew a
  20px label where Figma's PillTab/Vertical has 24, the 100 tile 16 (Figma 20), the 86 tile 12 (Figma 16). They are
  back to 24 / 20 / 16, and 12 on the 62 tile as before. Horizontal tabs are unchanged. Nothing to do when updating;
  check a vertical bar whose labels are long words, which now take more room.
- **A Text Area (`TextField multiline`) grows as you type without `value`.** It re-fitted its height only when its
  `value` prop changed, so a field on `defaultValue` (or none) stayed the size it opened at and scrolled inside. It
  now re-fits on every input as well.
- **Checkbox and Radio are 44 tall under a finger** (Tej's pick, 2026-12-10), as MenuItem rows are: on a touch
  screen the control grows, its glyph and label centred, and a wrapping label keeps its box on the first line. A mouse
  keeps today's sizes, measured unchanged against 0.7.1. The glyph and label now sit in an inner box: a `className`
  on the control still styles the control, but a `gap-*` there no longer spaces the glyph from the label.
- **An `indeterminate` Checkbox draws its mixed mark**, a filled minus-square (Tej's pick, 2026-12-10). It told a
  screen reader "mixed" and showed an empty box. The mark wins over `checked`. Story: Checkbox → Mixed.
- **Past `maxRows`, a Text Area scrolls.** Its overflow was always hidden, so the lines past the cap couldn't be
  reached with a wheel or a trackpad. It stays hidden while the box fits, and turns to scrolling once the text is
  taller than the cap. The `Multiline` story tests both.

### Docs

- Storybook renders the usage guides' tables as tables: without GitHub-flavoured Markdown (`remark-gfm`, added to the
  docs addon) every guide printed its `| … |` rows as text. The guides shipped in the package were never affected.

- Usage guides for **Sheet**, **Checkbox and Radio** (one guide, as they share a stories file) and **TextLink**, so
  `drydock.json` now points 76 of 87 components at a guide (72 before). The Dropdown, MenuItem, TextField and Modal
  guides link to them, and Button's sends links in body copy to TextLink.
- TextField's guide no longer calls it single-line only: `multiline` is the Text Area.

### Site

- The hub tab bar answers a click at once: it showed the new tab only once the page's code had loaded (230–780 ms on
  a cold page, because the router's navigation is a transition); now it moves in 22–69 ms, and the hub's pages are
  fetched while the browser is idle and when a tab is hovered or focused.
- The Icons page's hero loaded the whole Phosphor library (986 KB gzipped); it imports the 90 icons it draws
  (92 KB), and its scrolling columns read their heights before writing, one style pass a frame instead of one per
  column.
- Header: the Storybook link is a pill, and the density switch is three toolbar toggles, the same tertiary circle
  button as the theme switch beside it.
- Notifications: the Alert Banner demo docks a real banner under the header, edge to edge, picked by reason chips (one
  at a time; the × or leaving the page clears it), in place of four banners boxed in a card, which broke the rule
  that a banner is full width only. Sticky page tabs sit under a docked banner.
- New demos: Checkbox and Radio, the bare ToggleBase switch, the Text Area and Text Link (Text Fields), and the
  Skeleton (Loading). The destructive menu row is `MenuItem destructive`; Navigation's and Privacy's links in copy are
  TextLinks; the delete dialogue and the two dialogues without one have icons for their subject; the plan picker
  closes on a scrim click; the info tooltip opens on a tap; Cards uses the brand ink.
- Copy brought up to date with the components across the pages.

## 0.7.1 — 2026-12-10

### Changed

- **Disabled text is a touch darker in light mode** (Tej's pick, 2026-12-10). `text-disabled` in light is now
  `text-primary` at 50 % (was 40 %), changed in Figma's Theme collection first: 3.67:1 on the page where it was 2.69,
  close to dark's 3.79. It shows in BottomNav's resting items, DatePicker's days from the months either side,
  StepperPill's upcoming number, VerificationCode's placeholder and dash, and a disabled PillTab. **Dark mode does
  not change** (its `text-disabled` stays at 40 %; the built CSS differs in six declarations, one per brand's light
  theme, and none in dark). Nothing to do when updating.

## 0.7.0 — 2026-12-10

### Changed

- **Light mode reads better: the brand colour as ink has its own tokens** (Tej's picks, 2026-12-10). In light mode a
  brand's `primary-action` is a mid-tone chosen for buttons, and as text, icons and outlines on a light page it failed
  contrast in most brands (Drydock's toolbar icons measured 2.24:1). Three new colour tokens, made in Figma:
  `primary-ink` (light: the brand's deep end, `Primary-Contrast`; dark: exactly what `primary-action` is),
  `primary-ink-muted` (80 % of it in light, 50 % in dark) and `primary-ink-hover` (100 % in light, 75 % in dark).
  The components use them wherever the brand colour is ink rather than a fill: secondary and tertiary Button labels
  (so IconButton and Toolbar items), Chip labels and icons, Checkbox and Radio glyphs, the labelled Loader's spinner,
  BottomNav's active item, every focus ring, and the active and hover outlines of TextField, SearchBar, Dropdown,
  DatePicker, Card, StatTile, StepperPill and VerificationCode. Pill Tabs and SideNav items at rest take
  `primary-ink-muted` (was `surface-transparent-primary-action-50`); SegmentedControl's hover takes
  `primary-ink-hover` (was `-75`). Fills stay `primary-action`, and primary button labels stay as they were. **Dark
  mode does not change**: every component story's computed styles in dark are the same before and after (390 stories
  × Drydock, CombJelly and Lyfeboat; only the Colors page differs, listing the new tokens). Success and warning
  are one step darker in light (Phthalo Green 700, Horizon Yellow 700). **In an app**: nothing breaks; where the app
  paints brand-coloured text, icons or outlines of its own with `*-primary-action`, switch those to `*-primary-ink`
  to match (`text-primary-ink`, `border-primary-ink`, `outline-primary-ink`) and keep `primary-action` for fills.
- **`AlertBanner` has no shadow** (Tej, 2026-12-09, from the Figma set). It docks flush under the nav as part of
  the page's chrome, and the Mist Shadow lg it shared with the floating Snackbar made it look like it hovered. The
  Snackbar and AlertDialogue keep theirs. Nothing to change in an app.
- **`ToolTab` / `ToolTabBar` are now `PillTab` / `PillTabBar`** (Tej's pick "Pill Tab Bar", 2026-12-09). `Toolbar`
  (tools: actions, toggles that stay on, menus) and `ToolTabBar` (tabs that pick exactly one view or context at a
  time, the job of a `ClassicTabBar`, as pills in a tray) were too easy to confuse. The helpers and types follow:
  `pillTabStyles`, `pillTabIconSize`, `pillTabTrailingIconSize`, `pillTabTileIconSize` (was `toolTileIconSize`),
  `PillTabProps`, `PillTabVariantProps`, `PillTabBarProps`, `PillTabSize`, `PillTabBarSize`. Nothing looks or behaves
  differently. **The old names still work for this release** as deprecated aliases of the new ones (your editor
  strikes them through), and go in the next minor: switch your imports, e.g. `import {PillTab, PillTabBar} from
  'drydock-design-system'`. In Storybook they are Tabs → PillTab and Tabs → PillTabBar.

### Fixed

- **`SideNav generic`: the collapse button is generic too.** It stayed a brand-tinted tertiary IconButton, the one
  coloured thing left on a generic rail (Tej, 2026-12-09). It now takes the rail's `generic`.

## 0.6.12 — 2026-12-10

### Fixed

- **`Menu`: a menu cut short opens with its checked row in view, in its middle, and its cut edges fade, as a
  Dropdown's list does.** Base UI's Menu brings nothing into view, so a menu that had to scroll always opened at its
  top, whatever was checked. On an iPhone that hid the answer: in Dock's Text Style menu, opened in a heading, the
  checked row (Header xl) was below the fold (2026-12-09). Now a checked or selected row (`data-on`) opens in the
  middle, or as near it as the menu allows near either end, and the menu is the reader's the moment they scroll,
  press or type. Opened from the keyboard, focus is on the first row and that row stays in view. A menu that fits
  doesn't move. Dropdown's rule and Menu's are now one hook (`useChosenInMiddle`); Dropdown's behaviour is unchanged
  and every Dropdown story passes as before.
- **`Menu`: its rows scroll inside the surface, and an edge fades where rows are hidden behind it** (Tej's pick "Add
  the Fade", 2026-12-09). The popup used to be the scroller, so its own padding scrolled away and rows were cut hard
  at the edge. The rows now sit in a list inside the surface (`[data-menu-list]`, with Dropdown's own list classes,
  now shared as `MENU_LIST_CLASS`), so the surface's padding, border and shadow stay put. **If an app reached into a
  Menu's popup for its scroll position** (`[data-slot="menu"]`'s `scrollTop`), read `[data-menu-list]` instead;
  anything that only looks for rows inside the popup is unaffected. Proved by six new stories under Menu → A Menu Cut
  Short: with the centring off, the four that check it fail; with the fade off, the three that check it fail.

## 0.6.11 — 2026-12-09

### Fixed

- **`Dropdown`: a list that hasn't been touched keeps what is chosen in its middle when its room changes.** 0.6.10
  put the chosen option back in the middle only in the popup's first moments (300 ms). On an iPhone that isn't long
  enough: a list opened while the keyboard is leaving is fitted to the half screen above the keyboard, and is given
  the whole screen when the keyboard has gone, about 545 ms after the tap (measured in real Safari, 2026-12-08, with
  Dock's New Event sheet, which opens with the keyboard up). The list grew downward from where it was and the chosen
  time was left on its first row. Now a change of the list's size puts the chosen option back in the middle for as
  long as the reader hasn't scrolled, pressed or typed; after that nothing moves it, as before (a tap on Search
  raises the keyboard and shortens the list: it stays where they left it). Nothing to change in an app. Proved by
  the new story Dropdown → Long List, the Room Changes, which fails on 0.6.10 with the chosen row 80 off the middle.
- **DrydockKit: a theme's colors are one shared object, not a 1.6 KB value.** `DrydockColors` was a struct of 206
  colors, so every themed modifier copied 1,648 bytes onto the stack. An iPhone's main thread has 1,008 KB of stack
  (the simulator has 8 MB), and DeadByte's Now Playing screen ran out of it on the phone while passing every
  simulator test. `DrydockColors` is now a final class, resolved once per brand and appearance and shared, so a
  theme is 16 bytes wherever it is carried. Names and values are unchanged (all 2,460 still match the tokens), so
  `theme.colors.textPrimary` reads as before. **If an app made its own `DrydockColors` and changed a copy**, that
  copy is now shared: build a new one instead. (The npm package doesn't carry DrydockKit; this is for Swift apps.)

## 0.6.10 — 2026-12-08

### Fixed

- **`Dropdown`: a long list no longer opens beside its field, as tall as the window.** With room on neither side of
  the trigger the popup fell to the SIDE, where "the room" is the whole window: in Dock a list of 23 hours opened
  beside its field, 976 tall in a window of 1000 (Tej, 2026-12-08). Now, one rule per case: it fits under the
  trigger → under; it doesn't and fits over → over; it fits neither → the roomier of the two, as tall as that room,
  and the list scrolls. `popupSide="left"` / `"right"` is unchanged: that popup is asked to be beside its trigger.
- **`Dropdown`: a list shows eight rows and a half at most, then scrolls.** A list was as tall as the room it was
  given, which under a field in a tall window is most of the screen. The half row says there is more. The cap is
  the list's, so the search bar and a `popupHeader` stay pinned and aren't counted. It is counted in rows, not
  pixels (the new `menu-list-cap` utility), so it holds in every size, brand and density. A popup beside its trigger
  has no cap. **If you relied on a tall list under its trigger**, open it beside the trigger (`popupSide`) and size
  it with `menuClassName`.
- **`Dropdown`: a list opens with the chosen option in its middle.** It was brought into view by the shortest way,
  which left it on the list's last row, with nothing to show that later options sat below it (Tej's pick,
  2026-12-08). Near either end of the list it sits as near the middle as the list allows. It also stays in view when
  the popup is cut to the room, which it didn't always. Once the list has opened, or the moment the reader touches
  it, nothing moves it but them.
- **`Dropdown`: an edge of the list with options hidden behind it fades**, the way a sheet's does (`scroll-fade`;
  Tej's pick, 2026-12-08), and only that edge. The option a keyboard is on is scrolled clear of the fade.
- **`MenuItem`: on a touch screen a row is never under 44 tall.** A row's height follows its text and the density,
  so a Small row could be 40 on a phone (Dock's dropdowns were) and about 34 at the tight density, under a thumb's
  target. Under a finger (`pointer: coarse`) every row now has a minimum of 44, on its own, in a `Menu` and in a
  `Dropdown`. A mouse keeps the heights it had.
- **`SnackbarProvider`: a toast no longer lies over a docked `BottomNav`.** The stack sat `xl` from the bottom of the
  screen, which on a phone is where the tab bar is, so a message covered the tabs until it timed out (Tej,
  2026-12-08, Dock's "Test Sent" over its bar). A `BottomNav` docked at the bottom of the screen now says how much
  of that edge it covers (`--dd-bottom-nav-inset` on the root, in px, safe area included), and the stack at
  `bottom-center` and `bottom-end` sits `xl` above the bar's top instead. Nothing to set up, and nothing changes
  where there is no bar: one that is hidden (a wider breakpoint, the keyboard up) or drawn somewhere other than the
  bottom of the screen covers nothing, and the property is not set. Your own fixed-to-the-bottom elements can read
  it the same way: `bottom: calc(var(--spacing-xl) + var(--dd-bottom-nav-inset, 0px))`.

## 0.6.9 — 2026-12-07

### Changed

- **`Tooltip`: on a touch screen, a tap on a control just runs it.** Since 0.1.2 every tooltip opened on a tap on
  a coarse pointer, so a button that does something ran AND left its label over the page until the next tap somewhere
  else (an icon button that toggles in place showed it worst). Now a tap opens a tooltip only where the tap does
  nothing else: an info glyph (`openOnClick`) or a target that is not a control (a word, a status dot). On a button,
  a link, a tab, a menu item or a field the tap is the control's action and no label opens; labels still show on
  hover and keyboard focus. The tap is also left alone: it is no longer prevented or stopped, so an icon button that
  is a link leaves, a submit submits, and whatever the control sits in hears the click. Nothing changes under a
  mouse. The focus a touch brings opens nothing either, even where the browser calls it visible (a tap made by a
  test's script). If a phone user must be able to read what a tooltip says, give the control a visible label, or
  make the trigger an info glyph with `openOnClick`.

## 0.6.8 — 2026-12-06

### Changed

- **`SearchBar`: a phone's Return key reads Search.** The input now carries `enterKeyHint="search"` by default; pass
  another `enterKeyHint` to change it. Nothing changes on a computer.
- **`DatePicker`: Clear Date is a thumb's 44 on a touch screen.** The × was 26 to 36 across. Its look is unchanged;
  on a coarse pointer its target is a 44 square centred on it. Under a mouse it is as it was.
- **`Modal`, `Drawer`, `Sheet`: a body of only words can be scrolled from the keyboard.** When the body is cut off
  and holds nothing the Tab key can land on, the body is a Tab stop itself, with the focus ring inside its edge
  (axe `scrollable-region-focusable`; Chrome did this by itself, Safari and Firefox did not). A body with a field or
  a button in it is unchanged. The hook is exported as `useKeyboardScroll`.

### Fixed

- **Modal and Drawer guides: body copy is `body-md`.** The guides still said `body-sm`, the 14px floor; the
  components have used `body-md` (16px) since 2026-09-24.

## 0.6.7 — 2026-12-06

### Changed

- **`Modal`, `Drawer`, `Sheet`: the body fades where it is cut off.** The body scrolls between a header and a footer
  that stay put, and it used to end in a hard line under the title and over the buttons (Dock's New Task sheet on a
  phone). Now a clipped edge ramps out, with the `scroll-fade` utility on `DialogBody`: only while something is hidden
  behind that edge, so a body that fits is never dimmed (Tej, 2026-12-05). Nothing to do. If you had wrapped a
  dialog's content in your own `ScrollFade`, take it out: the body already is one.
- **`useScrollFade`: children that arrive later are noticed.** It re-measured when a child grew, not when one was
  added or removed, so the fade waited for the next scroll. Nothing to do.

## 0.6.6 — 2026-12-04

### Changed

- **`SnackbarProvider`: several toasts sit behind the newest.** They used to pile into a column, which covered
  whatever was at the bottom of the page (Dock: a composer's Discard and Send). Now the newest is in front and each
  one behind shows only its edge, a step smaller; hovering the stack, focusing it or tapping it opens the column,
  with every toast readable and its timer paused (Tej, 2026-12-04). A toast swiped away
  goes toward its own edge (up, for a stack at the top). `stacked={false}` keeps the plain column. Nothing to do.

## 0.6.5 — 2026-12-04

### Added

- **`ToolTab`: `count`** — Figma's count text (Dock's inbox column): a number after the label at 70% of its ink;
  in a Vertical / InLine bar the labels take the room between, so the counts line up at the right edge. Nothing to do.

### Fixed

- **Nothing sits under a phone's status bar.** In an edge-to-edge app (`viewport-fit=cover`) a side `Drawer` and the
  `NavSideDrawer` started at the very top, and a tall bottom `Drawer` / `Sheet` or `Modal` could reach it. Side drawers
  now pad by `env(safe-area-inset-top)`, and bottom drawers and modals stop short of it (Tej, 2026-12-03). The inset is
  0 where there is no status bar, so nothing else changes. Nothing to do.

- **`Dropdown`: the menu grows to fit its options.** It was pinned to the trigger's width, so a narrow trigger
  ("All Inboxes") clipped longer options (Tej, 2026-12-03: email addresses cut off on a phone). Now it is at least
  the trigger's width, as wide as its longest option, and never wider than the room there is. A full-width field's
  menu looks the same as before. Nothing to do.

- **Layers in a fixed order: Modal and Menu `z-50`, Snackbar `z-60`, Tooltip `z-70`.** All three shared `z-50`, so a
  later one could cover another: the Snackbar's own Dismiss tooltip sat behind the Snackbar, and a toast fired from inside
  a modal painted under it (Tej, 2026-12-03). A project that raised its SnackbarProvider itself (Dock's `z-60`) can drop
  that. Nothing else to do.

### Changed

- **`Snackbar`: `corner-sm` corners, not a pill** (Tej, 2026-12-03). The panel keeps its size, padding, shadow and
  circle ×; only its radius changes, in every brand and theme, inline and as toasts. Nothing to do in a project
  unless it styled around the pill.

## 0.6.4 — 2026-12-03

### Added

- **`Skeleton`: the shape of content on its way.** Grey shapes where the rows, tiles or lines will land, pulsing
  softly (Tailwind's `animate-pulse`, still under reduced motion), so a page keeps its layout while it loads. Four
  pieces: `Skeleton` (a `block`, `circle` or `pill`, sized by its classes), `SkeletonText` (lines at a type size, the
  last one short, each line the real text style's height), `SkeletonGroup` (one `role="status"`, its `label` said as
  it appears, its shapes hidden) and `useLoadingDelay` (shown once a load has lasted 300 ms, and only while it's
  still loading: a quick load shows nothing, and the content replaces it the moment it lands). Brand-tinted by
  default, `generic` for internal tools. Storybook: Loading → Skeleton. **Dock:** can drop its copy and import these.

## 0.6.3 — 2026-12-02

### Added

- **`StatTile`: a headline number with its change.** Promoted from CombJelly Fleet's Analytics page so Dock's
  dashboards and Fleet draw from one component. A label, the value, the change against the period before (an arrow
  and a signed figure, green when it moved the good way, red when it moved the bad way; `goodWhen="down"` for counts
  that should fall) and a quiet note. `onClick` makes it a button that drills in, `render={<a href="…" />}` a link;
  `generic` puts it on Card's neutral panel. Flat, with Card's surface and hover. Opt-in: nothing changes until a
  project uses it.
- **`DailyLine`: one count per day as a line.** Also from Fleet: a 2px line with a 10 % wash, gridlines at 0, half and
  a round top, and the last day's value at the end. The pointer and ← → (Home, End, Escape) move a readout along the
  days, a live region reads each one out, and every value is in a visually hidden table. `format` writes the values
  everywhere they show; `generic` draws the line in neutral ink. **Fleet:** can swap its own copies for these two.

- **`scrollbars-subtle`: Drydock's scrollbar for a whole app.** The same thin, token-coloured scrollbar as
  `scrollbar-subtle` (25 % ink thumb on a clear track, 50 % on hover), applied to every scroller inside the element
  it's on. Put it once on the app's root instead of on each panel, so the scrollers nobody remembered to class
  (a modal body, a board) match too. A scroller with `scrollbar-none` keeps hiding its bar. Opt-in: nothing changes
  until a project adds the class. **Dock:** puts it on `<html>`.

### Fixed

- **Menu rows no longer draw a clipped focus box.** Arrowing through a `Menu` or `Dropdown` showed the highlighted
  row twice — the wash AND a 2px focus ring — and on the last row the popup's rounded corner cut the ring off. A
  highlighted row in a host now shows the wash alone (the menu's own focus marker); standalone rows keep the ring.

## 0.6.2 — 2026-11-24

### Fixed

- **A tapped tooltip stays open on a phone.** On a touch screen the finger lifting reads as the pointer leaving the
  trigger, and Base UI closed the tooltip 26ms after the tap opened it, so an info glyph showed nothing on a phone
  (found on combjelly.io's account page). Now what a press opened, the pointer leaving doesn't close; a second press,
  a press outside, or Escape does. With a mouse and `openOnClick` the same holds: a clicked-open tooltip stays put when
  the pointer moves off. Nothing to do but update. (The `OpenOnClick` story proves it.)

## 0.6.1 — 2026-11-16

### Added

- **A Stepper step can be `failed`.** It ran and did not succeed: behind you, it shows a red ✗ where the tick
  goes, keeps the completed fill, and its accessible name says "(failed)". Display only, like the tick: `complete`
  still decides which steps can be reached, so a flow that carries on past a failed step marks it `complete` too.
  For runs looked back on (CombJelly Fleet's Set Up history). Nothing to do but update.

## 0.6.0 — 2026-11-09

### Added

- **DatePicker**, promoted from Dock. One day from a month grid, on the Dropdown's trigger and sizes (default `lg`)
  so it sits level with the dropdowns in a form row; values are `YYYY-MM-DD` strings (`toDateKey` / `fromDateKey`).
  Base UI Popover plus the WAI-ARIA date picker keyboard pattern; `min` / `max`, `weekStartsOn`, `locale`,
  `clearable`, `generic`. On drydock.design's Text Fields page. **Dock:** delete `src/components/DatePicker.tsx`
  and import it from the package.

### Fixed

- **An icon-only Tool Tab with a trailing caret keeps its side padding.** Since the control scale (0.4.0) every
  tab without a label dropped its padding to become a circle, which also caught icon + caret menu tools, so the
  pair ran edge to edge inside the hover fill (Dock's editor toolbar). A lone icon is still a circle. Nothing to do
  but update.

## 0.5.0 — 2026-11-04

### Changed — rename your text classes

- **One type ladder: a size name is one size in every family** (Tej's ruling). `header-md`, `body-md`, `label-md` and
  `accent-md` are all 16; the names are Tailwind's from `xs` (12) to `2xl` (24) and count on up to `11xl` (100).
  Before, `sm` meant 10 in body, 16 in header, 24 in accent and 36 in display. Every family reads the same
  `--dd-type-<step>` variable, generated from the Breakpoint font-size tokens. **To update:** run
  `node scripts/type-scale-migration.mjs <src> --write` from a Drydock checkout, once (`--brand drydock` for a
  Drydock-branded app); it keeps every header, body and label size's pixels. `docs/type-scale-migration.md` has the
  whole map. Swift: `DrydockTextStyle` cases follow the new names and `style.points(for:)` gives the size.
- **Display and accent fill the same space in every brand.** Their size is the step × the brand's factor, measured
  so a headline covers the same area as in CombJelly's faces: Drydock and DD Mono Sharp ×1.13, Lyfeboat ×0.93,
  Swaytide ×0.9, DeadByte ×0.65 (accent: Lyfeboat ×1.13, Swaytide ×1.34). It replaces Drydock's one-step-up display
  sizes; DeadByte headlines, which ran about half again as big as the rest, come down. Story: Display Across Brands.
  A new brand needs its factors (`npm run type:factors -- --write`); the build stops without them. Figma's text
  styles have the new names but can't apply the factors, so non-CombJelly display text in Figma shows the plain step.

### Added

- **SegmentedControl `fill`**, a track colour from any token, as ToolTabBar and Accordion take it. (drydock.design's
  density switch is now `md` flush, the same height as the brand dropdown beside it, with no track colour.)

### Fixed

- **DrydockKit's generator runs again.** It read the text styles from `src/drydock.css`, which has held only imports
  since the stylesheet was split, and stopped there; it reads `src/styles/utilities.css` now.

- **A Button rendered as a link stays a link.** `render={<a href=… />}` (or a router link) went through Base UI's
  Button, which stamped `type="button"` and `tabindex` on the `<a>` and warned that it wasn't a `<button>`. The
  element now takes the button's look directly and keeps its own role. Story: Button → As Link.
- **A side-scrolling Stepper keeps the current step in view.** On a phone the row stayed at its start, so a few
  steps in, the step you were on was off the screen; the row now scrolls itself (not the page). Story: Stepper →
  Current Step In View.

## 0.4.1 — 2026-11-01

### Fixed

- **A `className` now overrides a component's spacing, corners and line height**, as anywhere else in Tailwind.
  `cn` (tailwind-merge) only knew Tailwind's numeric scale, so an app's `px-0` sat beside a component's `px-xl` and
  the stylesheet's order picked the winner: an override could silently lose. It now knows Drydock's names (spacing
  and `density-*` steps, `sharp` / `pill` / `button-*` corners, the extra line heights), and the later class wins.
  Story: Button → Class Name Overrides.
- What renders differently, checked element by element across every story and the apps that use Drydock: the
  vertical ToolTab tiles at 124 take the `p-md` they ask for (16 a side, as Figma draws them; it was 12), and a
  `className` meant as an override now applies. **When you update**, look at any place a `className` passes spacing
  or corners to a Drydock component: it used to lose quietly and now wins. In CombJelly Fleet that was a Help card
  gap (fixed to keep its look), in the portal the phone banner's gutter (now lined up with the page, as intended).

## 0.4.0 — 2026-11-01

### Added — generic everywhere the brand shows

- **`generic`** on Chip and FilterRow, TextField, VerificationCode, Dropdown (trigger and menu), Menu and MenuItem,
  Checkbox and Radio, Toggle, ClassicTabBar and ClassicTab, Stepper and StepperPill, Loader and LightLoader, SideNav,
  BottomNav, TopNav, Snackbar (and `SnackbarProvider`, and `show({generic})`), AlertBanner and AlertDialogue: the
  neutral form for internal tools and text-heavy pages. Focus rings stay brand. Anchors → Tinted and Generic shows
  every component both ways; each usage guide has a Generic section. Figma has no generic variants yet.

### Changed — the control height scale (a breaking change: see docs/size-scale-migration.md)

- **One height scale for every control in a row**: `2xs` 24 · `xs` 32 · `sm` 40 · `md` 48 · `lg` 56 · `xl` 64 ·
  `2xl` 72 · `3xl` 80, the component's outer height in every brand and density (`src/lib/controlSize.ts`). Button,
  IconButton, Chip, ToolTab, ToolTabBar, SegmentedControl, Toolbar, ClassicTab, SearchBar, TextField, Dropdown,
  VerificationCode and StepperPill are on it; trays hold items one size down. MenuItem and Accordion are unchanged.
- **New sizes** so nothing has to shrink: Button `xl` and `2xs`, Chip `xl` and `2xl`, ToolTab `xl`, `2xl` and `2xs`,
  ToolTabBar and SegmentedControl up to `3xl`, Toolbar up to `2xl`, ClassicTab `xl` to `3xl`, SearchBar `xs`,
  TextField and Dropdown `xl`, VerificationCode `xl` to `3xl`, StepperPill `lg`.
- **Most size names now mean a different height.** `docs/size-scale-migration.md` maps every old size to the one that
  keeps its look; `node scripts/size-migration-scan.mjs <app-src>` lists every edit in an app.
- **One row, one size**: controls side by side take the same size name. After converting, line each row up;
  `node scripts/row-check.mjs <url> <paths>` lists neighbouring controls of different heights and anything drawn off
  its size. See docs/size-scale-migration.md, "Then line up every row".
- **Controls hold their height at every density and breakpoint**, as Button already did; spacing and type still move.

### Added

- **`SegmentedControl flush`**: the segments are the control's own size, edge to edge, so the sliding pill meets the
  track's edge (the old `sm`'s look, at any size). Same height either way. ToolTab gains `3xl` (80) for a flush `3xl`.
  Story: Segmented Control → Flush.
- **`ToolTabBar generic`**: the neutral bar, Toolbar's generic look (tray on `surface-elevation-1` with a
  `stroke-neutral-subtle` edge, tabs at 50 % ink, the active tab on a 25 % neutral fill in primary ink). And **`elevated`**
  (default true) to drop the tray's Mist Shadow on a plain page. Story: ToolTabBar → Generic.
- **`SegmentedControl generic`**: the sliding pill on a 25 % neutral fill and neutral segment ink, as
  `ToolTabBar generic` (`tint` still sets the track). Story: SegmentedControl → Generic.
- **`ToolTabBar fill`**: the tray's colour straight from a token (`surface-transparent-10`), as Accordion's. Story:
  ToolTabBar → Generic.
- **`Accordion fill`**: the colour straight from a token, overriding `tint` and `elevation`. A translucent fill
  (`surface-transparent-neutral-10`) takes on the page; hover lays a 10 % neutral layer on top, painted solid (the
  colour it makes over the page) while hovered so the connector joins the pill and circle without seams. Story: Accordion → Fill.
- **`SearchBar generic`**: the neutral bar (10 % neutral fill, neutral outline and caret). Story: Search Bar → Generic.
- **`Card tint` and `elevated`**: `tint="neutral"` takes the brand out of the fill and stroke (Modal's neutral
  surface); `elevated={false}` is a flat panel, without the inner glow, Mist Shadow or blur. Story: Card → Flat.
- **Usage guides ship in the package**: every component's Storybook docs page as Markdown in `docs/components/`, and
  `drydock.json` points at each one (`components.<Name>.usage`). Read the guide before using a component.
- **Brand-tinted or generic**: documented on Card, Accordion and ToolTabBar, in the skill and in `drydock.json`'s
  rules. Consumer pages are brand-tinted; internal tools and text-heavy pages (help, docs, settings) are generic,
  without decorative shadows.

### Changed

- **`ClassicTabBar` is plain by default**: the tabs sit on the page over the baseline, with no fill and no side
  padding, so the first tab lines up with the content. `filled` brings back the Figma strip, for a bar that runs edge
  to edge as its own band. **To keep the old look, add `filled`.** Story: ClassicTabBar → Plain and Filled.
- **AlertBanner's guide** says plainly: full width only (edge to edge of the screen or of its container), and only
  for a condition, never for standing content like a rule or a tip.

### Fixed

- **Snackbar and AlertBanner's × is `sm`**, the height of the `sm` action beside it (it was 48 beside 40). The Alert
  Dialogue's corner × stays `md`.
- **Controls keep their size when a container is short of room**: a flex row or column shrinks a plain height or
  width, so an icon-only button drew 34 × 48 in a crowded row and a 40 button was crushed to 24 in a fixed-height
  column. Every size on the scale is now a height (or width) and a minimum, so the control holds and the container
  overflows or scrolls instead. Stories: IconButton → In A Tight Row and Button → In A Short Column, which measure
  every size.
- **Accordion icons sit on the title's first line**: centred against a two-line title, the icon floated between the
  lines.

- **Accordion rows could balloon into ovals and stay that way**: the closed height was measured from the title row,
  whose minimum height is set from that same closed height, so it could grow but never shrink. One tall moment (a
  title wrapping a word per line while the page laid out at zero width) left every row a giant oval on a phone. It
  now measures the title's own content.

## 0.3.9 — 2026-10-29

### Added

- **Toolbar toggles and menus**: `ToolbarToggle` (a tool that stays on until pressed again, announced as pressed) and
  `ToolbarToggleGroup` (one of a set with `selection="single"`, or any), and a `Menu` whose `trigger` is a toolbar
  button. A pressed toggle, and a tool whose menu is open, show ToolTab's active look (generic: a stronger neutral
  fill), as Dock's rich-text editor shows its tools. Stories: Toolbar → Toggles, Menu Tool.

### Fixed

- **Toolbar buttons ignored their `onClick`**: the toolbar's props were spread over the button's, so a handler passed to
  `ToolbarIconButton` or `ToolbarButton` never ran (CombJelly Fleet's zoom buttons did nothing). Each item now hands its
  props to Base UI, which merges them. Update to get working buttons; nothing else to change. Story: Toolbar → Actions
  clicks them as a test.

## 0.3.8 — 2026-10-29

(0.3.6 and 0.3.7 were tagged but never reached npm: their publishes stopped at npm's security-key step, and each run
again cut a new version. Running the release again now finishes a stopped release instead. These are 0.3.6's notes.)

### Added

- **`generic` on `Toolbar`**: a neutral tray (`surface-elevation-1`, `stroke-neutral-subtle`, the generic Menu's
  surface) and generic buttons instead of the brand tint, for products with neutral chrome. Off by default; nothing to
  change in a project. Story: Toolbar → Generic.

## 0.3.5 — 2026-10-29

### Added

- **`Toolbar`** (with `ToolbarIconButton`, `ToolbarButton`, `ToolbarSeparator`, `ToolbarGroup`): a floating tray of
  actions, horizontal or vertical, for a map's zoom controls, an editor's formatting, a canvas's tools. Built on Base UI
  Toolbar (one Tab stop, arrow keys along it, disabled items stay focusable); the tray is ToolTabBar's, so the two read
  as one family. Use it where buttons each do something once; ToolTabBar stays for picking one of several. Nothing to
  change in a project. Story: Toolbar.

## 0.3.4 — 2026-10-29

(0.3.3 was tagged but never reached npm: its publish stopped at two-factor sign-in, and the release ran again as
0.3.4. The notes are the same.)

### Added

- **`tint` on `SegmentedControl`**: `"base"` (default, the Figma track, `surface-elevation-0`) or `"neutral"`, a
  10 % neutral wash for a page that is itself tinted. On the CombJelly portal's blue-grey the base track read as a
  hole (Tej, 2026-10-28). Nothing to change in a project; pass `tint="neutral"` where the track looks too dark.
  Story: SegmentedControl → Neutral Tint.

## 0.3.2 — 2026-10-23

### Added

- **`actions` on `Modal`, `ModalCard`, `Drawer` and `Sheet`**: icon buttons in the header, left of the ×. Style them
  like the × (`IconButton` tertiary, `size="sm"`, `circle`, `generic`) and give each a tooltip. Story: Modal →
  Header Actions.
- **`VerificationCode` `fullWidth`**: the row spans its container and the slots spread across it (keeping their
  square size, capped at 84), so the first and last slot line up with the edges of the content around them, e.g.
  a full-width button row. Off by default.

### Changed

- **Tooltips pass Escape on.** Escape closes the tooltip and whatever it sits in (a dialog, a drawer) in one press. A
  tooltip is a hint, not a layer anyone opened; before, the first Escape in a dialog only closed a tooltip that
  keyboard focus had opened. Nothing to change in a project.
- **`TopNav` `rule="gradient"` survives browser zoom.** It was a 1px background stripe, which at 90 % zoom is 0.9
  device px and rounded away to nothing; it's now a border (`border-image`), which is never thinner than one device
  pixel. New utility: `border-gradient-brand-x` (the brand gradient as a border). Nothing to change in a project.
- **Notification icons sit in line with the title**, not centred on title and description together: `AlertBanner`,
  `Snackbar` and `useSnackbar()` toasts (Tej, 2026-10-21). The icon and copy are one group (`NotificationIcon` now
  wraps the copy), so a one-line toast still centres. `AlertDialogue` (a centred stack), `Modal`'s one-line header,
  and `Checkbox` / `Toggle` (already first-line) are unchanged. Nothing to change in a project.
- **`AlertBanner` puts its action under the copy below `md`.** Beside it, a two-word action squeezed the title and
  description to a few words a line on a phone. From `md` up it's the same row as before. Nothing to change in a
  project.
- **`VerificationCode` looks like the original CombJelly login** (Tej, 2026-10-21): no fill and a 1px
  `stroke-neutral-subtle` border at rest, empty or filled (`stroke-neutral-primary` on hover); a **1px** `primary-action` ring (was 4px) plus the 10 % wash for the
  focused slot and the accepted cascade; a 1px `status-error` ring for an error; digits in the **header** face
  (header md / lg / xl, was display) and the slot capped at 48 / 64 / 84px per size (was 84 at every size). Projects
  that want the old large slot pass `size="lg"`.
- **`VerificationCode` filled slots are neutral.** A typed digit sits in a `surface-transparent-10` fill in
  `text-primary`, with no ring (it was a 2px `primary-action` ring and `primary-action` digits). Green now means the
  slot you are typing in, or an accepted code, so the `accepted` cascade turns each slot from neutral to green
  instead of only thickening a ring that was already there, with no white flash on the way (Tej, 2026-10-21).
  Nothing to change in a project.
- **`VerificationCode` `accepted`** now cascades the FOCUSED ring instead of the success colours: each slot takes
  the 4px `primary-action` ring and a 10 % `primary-action` wash (`surface-transparent-primary-action-10`), left to
  right, `revealStep` apart, and keeps them. No `status-success` colour or `surface-success` fill any more (Tej,
  2026-10-20). Nothing to change in a project; every screen that passes
  `accepted` (combjelly.io's sign-in and Subscribe codes included) picks up the new look.

- **Destructive hovers** (`Button` / `IconButton` secondary and tertiary, destructive `MenuItem`) wash with
  `surface-error` at 25 % instead of the solid token. There are no transparent error tokens, and the solid dark red
  sat on any surface other than the page as a block (Tej, 2026-10-20). Nothing to change in a project.

## 0.3.1 — 2026-10-20

### Added

- **Dialog steps** on `Modal`, `Drawer`, `Sheet` and `ModalCard`: a dialog that leads to another steps forward
  inside itself instead of closing and opening a second one. `onBack` puts a back arrow (tertiary, Small, circle,
  `generic`, no tooltip) where the icon disc was; `backLabel` names it (default "Back"); `step` names the step
  showing, and focus moves to the panel when it changes. × and Escape still close the whole dialog.
  `dialogBackButton`, `DialogStepProps` and `useStepFocus` are exported, and `DialogHeader` takes `back`. See
  Modal → Steps. Nothing changes for a dialog that doesn't pass them.

### Fixed

- **`Checkbox` and `Radio`** centre their glyph on the label's first line in every brand and density. The glyph
  box was a fixed 27px (one line of 18px type), so with 16px labels the glyph sat 1.5px low and the text read as
  too high. It is now one line of the label's own text style. Nothing to change in a project.
- **`TextField` with `multiline`** centres its leading and trailing icons on the first line. They were pinned to the
  top of the box, 2–3px above the line's centre.
- **`Toggle`** keeps the switch on the first line of a label that wraps. It was centred on the whole label, so a
  two-line label put the switch between its lines. Single-line toggles are unchanged.

## 0.3.0 — 2026-10-18

### Added

- **`Scrim`**, Figma's Scrim in three weights: `light`, `medium` (default) and `heavy`, each a scrim colour token
  with its own background blur (12 / 8 / 4px — Figma's labels are double, its blur number being twice the CSS
  radius). `contained` fills the parent instead of the viewport. `scrimStyles` and `dialogScrim(weight)` are exported
  for overlays of your own.
- **A `scrim` prop on `Modal`, `Drawer`, `NavSideDrawer` and `AlertDialogue`** picks the weight. Default `medium`.

- **ToolTabBar/Vertical/InLine**: `<ToolTabBar orientation="vertical" layout="inline">`, a column of Horizontal pills
  as wide as the widest, left-aligned, labels always shown. `orientation="vertical"` alone is Vertical/Stacked.
- **An XSmall Vertical ToolTab** (Figma 4954:1752): a 62 × 62 tile. A vertical `xs` tab used to fall back to Small.
- **`ToggleBase`**, the switch on its own (Figma `_ToggleBase`) — what `Toggle` used to be without a `label`.

### Changed

- **`Toggle` is the switch WITH its label** (Figma `Toggle`), and `label` is required. A `Toggle` that had only an
  `aria-label` becomes `<ToggleBase aria-label="…">`. The label now follows Figma: `text-primary` on, `text-tertiary`
  off, `text-secondary` on hover; `body-2xl-medium` at Large (it was always `body-lg-medium`); and hovering the label
  hovers the track. Props other than `className` go to the switch; `className` and the rest go to the row.
- **Vertical `ToolTabBar`s have no tray** (Figma): no fill, padding or shadow, only the active tab is filled, and the gap
  is `2xs` (`xs` at Large). A layout that relied on the old tinted tray behind a vertical bar will look different.
- **Dialog scrims blur 8px, up from 4px.** They now draw the medium `Scrim`. Nothing to do; pass `scrim` to change it.
  `dialogBackdrop` is still exported, as the medium scrim.

## 0.2.2 — 2026-10-15

Five upstream items from building CombJelly's site. No props removed; two of them change what you see.

### Changed

- **`SegmentedControl` hover paints no fill.** Hovering an unselected segment used to add a 10% background, which
  read as a second selection next to the sliding pill. Now only its label and icon brighten, from the 50% tint to
  75%. `ToolTabBar` and `SideNav` keep their hover fill. Nothing to do.
- **`VerificationCode` slots are square.** Fluid width capped at 84, and the width is the height, so a slot is
  84 × 84 on a wide layout and stays square as it shrinks on a phone. They used to be tall rectangles (84 × 106 at
  `md`). If a layout reserved the old height, it is now shorter.

### Added

- **A searchable `Dropdown` takes the match on Enter.** The first match is highlighted as you type, so typing a
  country and pressing Enter picks it — no ArrowDown first.
- **`DropdownOption.keywords`** — extra words search matches on, never shown, so a row can read "Türkiye" and still
  be found by "Turkey". Search is now case- and accent-insensitive.
- **`ScrollFade`**, `useScrollFade` and the `scroll-fade` utility — a scroll region whose clipped edges fade out,
  each only while something is hidden behind it. The ramp is `space-5xl` and eases over 200ms.

## 0.2.1 — 2026-09-24

Three Stepper and Notification fixes, all found by building CombJelly's
checkout on the package. No props change; two of them change what you see.

### Fixed

- **A stepper contradicted itself about what was done.** `statusOf` drew a step
  as complete wherever you were standing, so walking the whole flow and
  stepping back to the first step left Shipping ticked while Plan was not —
  purely because one product's "done" flag happened to survive the trip back
  and the other's did not. **A step AHEAD of you is now always drawn in its
  default state, however complete it technically is** (Tej's rule): the tick
  means "you have been through this and it is behind you". Display only —
  `complete` still gates forward navigation, so a step you finished stays
  reachable from behind, it just does not wear the tick until you are past it
  again.
- **The StepperPill's number and label sat on a shared baseline.** Two spans of
  different font sizes in a flex row align by baseline, so the 16px number and
  the 12px label had their ink bottoms on the same line — measured 32 and 32
  inside a 44 pill, which puts the number's optical centre 2.5px above the
  label's and reads as "the number is bottom-aligned". The label now centres
  its own ink, which is what optical alignment between two sizes means.

### Changed

- **The icon rule is written down** (`Notification.tsx`, and the new "Icons"
  section of `CLAUDE.md`). An icon names the SUBJECT, not the category: the
  reason's icon is a FALLBACK and every notification component takes `icon`
  precisely so a product can do better. The colour already carries the
  severity. `error: Bug` is the one that gets misused — a bug is a software
  fault, so "this city is not available yet" wants a map pin, a declined card
  wants a card, an expired session a clock. No code change; the defaults are
  unchanged and still Figma's.

## 0.2.0 — 2026-09-24

Seven fixes to the dialog family, all of them found by building CombJelly's
marketing site on the package. Nothing existing has to change: every new prop
defaults to today's behaviour, and the two fixes that change behaviour are the
two that were defects.

### Fixed

- **A dialog opened with its DESTROY BUTTON armed.** Base UI focuses "the first
  tabbable element inside the popup", and in Drydock's card that is always the
  × — the header comes first in the DOM. So a screen reader announced "Close"
  before the title, and a keyboard user's first Enter threw the dialog away.
  `Modal` and `Drawer` now focus the PANEL, which Base UI already makes
  focusable and already picks for touch-opened dialogs so as not to summon a
  keyboard.

  If you worked around this from outside the component: you can stop. It had to
  be event-driven rather than scheduled off a frame — traced on a real open, the
  trigger takes focus at 42ms and the × only at 86ms, so anything an effect
  scheduled ran first and was overwritten.

- **The ×'s tooltip ate the first Escape.** `Dialog.Close` renders an
  `IconButton`, `IconButton` shows a tooltip on focus, and a tooltip is a
  dismissable layer — so Escape closed the TOOLTIP and left the dialog open. A
  second Escape closed the dialog. Combined with the focus bug, every freshly
  opened dialog swallowed the most reflexive thing anyone does to a modal. The ×
  now passes `tooltip={false}`; its `aria-label` already says "Close" and the
  glyph is universally understood.

### Changed

- **`Modal` and `Drawer` no longer share the heaviest shadow in the scale.**
  Both arrived with `mist-shadow-lg` and neither wants it: a modal is one step
  off the page, a bottom sheet is attached to its edge and barely leaves it.
  They are `mist-shadow-md` and `mist-shadow-sm` now, and `AlertDialogue` — the
  smallest dialog in the system — moves to `md` as well (Tej, 2026-09-22/23).

  ⚠️ **Every mist shadow carries a `backdrop-filter` as well as a box-shadow**
  (xs 2px … lg 12px), so a lighter shadow is also a thinner blur. That is why
  the old workaround needed Tailwind's `!` — which then marked the blur
  important too and silently thinned the glass.

- **A dialog's body text is `body-xl` (16px), where it was `body-lg` (14).**
  A dialog is usually asking somebody to read something and then decide, and
  14 is the size for a helper line under a field rather than the body of a
  question (Tej, 2026-09-24). `Modal` and `Drawer` share `DialogBody`, so both
  move; measured 16/24 regular in each.

- **A scrim carries a 4px backdrop blur.** Barely perceptible, and the point:
  dimming alone leaves type behind the scrim legible, and legible type reads as
  something you are meant to be looking at. `Modal`, `Drawer`, `NavSideDrawer`
  and `AlertDialogue` now share one exported `dialogBackdrop`, where each built
  its own before. Measured free — an iPhone 13 profile at 4× CPU throttle held a
  16.7ms median frame either way.

### Added

- **`tint` on `Modal`, `Drawer` and `ModalCard`** — `'brand'` (default) or
  `'neutral'`. The brand tint is right when the dialog IS the brand talking: a
  subscribe flow, a plan picker. It is too much on a dense or workaday panel,
  and without a prop the only way out was to override `className` and paint over
  a token that had already been painted — which every product then re-decided
  for itself.

  Three things change and no others: the fill loses the tint, the stroke moves
  to the neutral ramp, and the header's ICON DISC goes neutral with it. That
  last one is the reason this is a prop: it is inside the component, and a
  `className` cannot reach it.

- **`overlay` on `Modal` and `Drawer`**, defaulting to `true` — today's
  behaviour. It was hardcoded, and the cost was invisible: `glassSurface` asks
  for a 16px backdrop blur and the mist shadow carries another, and under an
  opaque fill neither can do anything at all. The panel paid for two backdrop
  filters and showed the result of neither. Pass `overlay={false}` for real
  glass.

- **`pill` on `Modal`, `Drawer`, `ModalCard` and `DialogFooter`.** Size and
  hierarchy were good defaults; the shape was an assumption, and `pill` is
  already a `Button` prop that simply was not forwarded. A product whose button
  language is pill could not use `cancel`/`confirm` at all — it had to
  hand-build a `footer` and re-derive size, hierarchy and spacing by hand, which
  is how dialog buttons drift a step larger and a shade greener than the
  system's own.

- **`glassBase`, `neutralSurface`, `neutralOverlaySurface`, `tintedSurface` and
  `dialogBackdrop`** are exported from `Card` / `Modal` for anything building
  its own panel. `glassBase` is `glassSurface` without the shadow, so a
  component can pick the shadow it actually wants instead of colliding with one.
  `glassSurface` itself is unchanged.

Four more, from the same site: the two things every field was missing, and the
two places a control did not fit the device it is most used on.

- **`required` draws something.** `TextField` did not take it at all;
  `Dropdown` took it, passed it to the control for validation, and drew
  nothing. So every field in the system LOOKED optional, and the only way to
  find out otherwise was to press the button and be told off — a bad way to
  learn it on a five-field address and a worse one on a checkout.

  Both now draw an asterisk after the label in `status-error`, the only colour
  in the system that means "this will stop you". It is `aria-hidden` with a
  real "(required)" beside it, because "star" read aloud is not information,
  and the prop still sets `required` on the control so assistive tech learns it
  from the field rather than from a decoration near it.

  **Using it:** mark the required ones, not the optional ones — both
  conventions exist and mixing them is what confuses people. Where nearly every
  field is required, say so once above the form and mark only the exceptions.
  And an asterisk is not a substitute for an error: it says a field will be
  needed, the error says what went wrong. A form needs both.

- **`Dropdown` takes `error` and `invalid`.** `TextField` had both and
  `Dropdown` had neither, so a form with one of each could not report a problem
  consistently — a strange thing for two controls in one system. It renders the
  message in place of the helper, colours the label and the trigger, and marks
  the field, exactly as `TextField` does.

- **`VerificationCode` fits a phone.** Its slots were a hard `w-[84px]`: six
  plus the dash need about 603px and a phone has 390, so the last slots were
  simply cut off — and no card width fixes it, because 603 does not fit a 390
  viewport at all. That matters more than most layout bugs because a
  verification code is overwhelmingly typed ON A PHONE.

  The slots are fluid now, capped at the 84 the design asks for. ⚠️ Two parts
  are load-bearing and neither is obvious: `min-w-0`, because a flex item
  refuses to shrink below its content without it; and `max-w-full` on the root,
  because an `inline-flex` sizes to its CONTENT and so never asks the slots to
  shrink however fluid they are. Measured: six slots in a 320px card, 31px
  each, nothing spilling.

- **`VerificationCode` can say the code was RIGHT.** It had three states —
  empty, filled, error — and a filled slot is ringed in `primary-action`, so
  the moment a code was accepted there was nothing left to change; on a brand
  whose action colour is already green there was nothing to change it to
  either. That is the wrong place to run out of states: everything else on a
  verification screen is preamble, and the one moment it exists for is the yes.

  `accepted` turns the slots `status-success`, one at a time from the left,
  `revealStep` apart (100ms by default, 0 or a reduced-motion preference lights
  them together). ⚠️ `disabled` is NOT how to freeze an accepted code —
  `data-disabled` drops the slots to 40% opacity and dims exactly the moment
  you are trying to celebrate; `accepted` sets `readOnly` and leaves them lit.

- **`ClassicTabBar` scrolls instead of clipping.** Its wrapper was
  `overflow-clip`, and four `md` tabs need about 436px — an iPhone 13 has 390
  and a small phone 320, so the last tabs sat off the right edge with nothing
  scrolling to reach them. Measured on a live account page: a paying member
  could not open their own Profile. A tab bar that does not fit has to scroll,
  not disappear.

  ⚠️ The tab list is `w-max` so it keeps its natural width inside the scroller.
  Letting it squeeze is how "Subscription" becomes "Subscrip…" — the row stops
  overflowing and starts lying about what is there.

- **`Button` heights are DECLARED, where they used to be emergent.** Only `xs`
  stated one; every other size was whatever its padding plus its label's
  line-height happened to add up to — so the scale was not a scale, and a size
  was not even self-consistent. Swept across a live site, `md` rendered 54px in
  one place and 56px in another, and `sm` 48 and 50, purely on what was inside
  them (Tej, 2026-09-22).

  | size | height | padding-x |
  |---|---|---|
  | lg | 64 | `2xl` |
  | md | 48 | `xl` (was `lg`) |
  | sm | 44 | `xl` (was an all-round `sm`) |
  | xs | 30 | `md` (was `xs`) |

  `xs` was always right, and it was right precisely BECAUSE it was the one size
  with a declared height. That is the whole argument.

  ⚠️ **There is an accessibility edge here, and it was in Drydock's own
  dialogs.** An icon-only `sm` rendered **36 × 36** — `aspect-square` squares
  the CONTENT box, not a height — which is under the 44 every touch-target
  guideline asks for. `Dialog.Close` is exactly that control, so the
  most-tapped thing in any dialog was below the minimum on a phone. Declared
  heights fix it: every icon button is now a true square at its size, measured
  64 / 48 / 44 / 30.

  ⚠️ `sm` and `xs` needed new icon-only equalizers alongside `lg` and `md`.
  Once a size has real padding for its LABEL, the icon-only square has to come
  from the declared height rather than from starving the label — `sm` at
  `px-xl` and `xs` at `px-md` are both wider than their square without one.

  **If you were compensating for this**, stop — heights move by a few px in
  both directions (md 54–56 → 48, sm 48–50 → 44, lg 68 → 64), and a product
  patch on top will now overshoot.

Four more, all from products working around the same kinds of gap.

- **`gradient-brand-x`** — the same four stops run ACROSS. ⚠️
  `gradient-brand` is `to bottom right`, and a corner rule on a box hundreds
  of pixels wide and two tall points the ramp almost straight DOWN: the whole
  sweep is squeezed into about four pixels of height, the element shows one
  narrow band of it, and both end stops never appear at all. Drydock's own
  Display tab painted its active underline with it, which is why that bar read
  as two colours rather than four (Tej, 2026-09-21). `ClassicTab` and
  `ClassicTabBar` now use the horizontal one.

  Reach for it on anything long and thin — an underline, a progress track, a
  divider. Anything roughly square keeps the corner rule, where the diagonal
  is the point.

- **`TopNav` takes `rule="gradient"`** — the brand gradient at 40%, which
  CombJelly's design asks for and which products were switching the rule off
  and redrawing themselves. ⚠️ It cannot be another entry in `topNavRules`,
  because a gradient is not a border: a gradient paints into the PADDING box,
  so `h-px` plus a border leaves a zero-height padding box and renders nothing
  at all. It is a pseudo-element with no border.

- **`TopNav` spaces its actions by `md`**, where it was `sm`. The Figma's
  RightStuff is `md`, so products were grouping and re-spacing the actions
  from the inside to get the drawn gap back. Figma is the source, so the
  component moved.

- **`Accordion` takes `tint`** — `brand` (default, `surface-primary-elevation-*`)
  or `neutral` (the generic `surface-elevation-*`). There was no way to ask for
  the generic ramp: the elevation was a step on a ramp the component had
  already chosen, so a product wanting a plain list was re-pointing
  `--dd-surface-primary-elevation-N` on a wrapper to change the component's
  mind. That works only because the pill, its hover step and the connector all
  resolve the same variables — and a product should not be reaching into a
  component's tokens at all. A wall of branded pills reads as decoration rather
  than as a list of questions, which is exactly what an FAQ does not want.

- **`Stepper` and `StepperPill`** — mirrors the Figma `Stepper` set
  (Orientation: Horizontal · Vertical × Size: Medium · Small) and
  `StepperPill` (Status: Upcoming · Active · Complete × State × Size).

  **Which steps can be clicked is the whole design.** Backwards is always
  allowed — you have been there. Forwards only when every step in between is
  `complete`, because a step's required fields are what make the next one
  meaningful. The current step is not a target.

  ⚠️ **A step you cannot reach has NO HOVER STATE** (Tej, 2026-09-24). A
  hover is a promise, and a control that will not answer should not make
  one. It is `disabled` too, so it is out of the tab order rather than
  sitting there silently ignoring a keyboard.

  The component does not know what "required" means for your form — you tell
  it by marking a step `complete`, and everything follows from that.
  `canNavigateTo` overrides the rule.

  ⚠️ **A horizontal stepper side-scrolls on a phone.** Four steps do not fit
  390px, and both alternatives are worse: wrapping turns a sequence into a
  paragraph, and shrinking truncates the labels that say what the steps are.

  ⚠️ **A pill never changes width.** Two things inside it would otherwise
  resize it and both are reserved against: the label, which swaps to "Go
  Back" on a completed pill, so the cell holds both and is as wide as the
  longer; and what leads it, since a completed step shows a check where its
  number was and the check is wider — 32 against "01"'s 19 at medium. A step
  crossing into complete measures 205px before and 205px after. Its
  accessible name does not swap either; a name that changes under the cursor
  is announced twice.

  ⚠️ **A completed pill's ink is `text-primary`, where the Figma binds
  `Unchanging-Black`.** `primary-accent` flips with the theme — dark in the
  dark theme, light in the light one — so an ink that does not flip can only
  be right on one side of it. Measured across all six brands: black on the
  accent is 11.8–14.9:1 in light (fine, and what the file draws) and
  **1.76–3.62:1 in dark**, under AA everywhere, which is what axe caught.
  `text-primary` is the same near-black in light and white in dark; worst
  case 5.41:1. Flagged to Tej.

- **`Checkbox` and `Radio`** — a real standalone checkbox and its label,
  built on Base UI, under names you can find.

  ⚠️ **They are NOT `MenuItem`, and the difference is the point.** A
  `MenuItem` is a full-bleed ROW: it fills its container, carries a hover
  wash and a selected wash, and rounds to a pill. All of that is right
  inside a menu, where the row is the hit target and the wash is how a menu
  shows its highlight — and all of it is wrong on a form, where a checkbox
  sitting in a tinted pill reads as a selected menu option rather than as a
  box somebody ticked (Tej, 2026-09-24).

  Same mark, none of the row: it hugs its content, the label is the hit
  target, and hover only moves the ink. Reach for `MenuItem` when the row IS
  inside a menu.

  ⚠️ It was ALSO undiscoverable, which is how this surfaced. A product
  searching the exports for "Checkbox" found nothing, concluded the system
  had none, and built its own.

- **"When to reach for this" on the components that were being confused.**
  Drydock documented what components ARE and not when to reach for them,
  and one site got the same component wrong twice because of it: every
  dialog shipped without its header mark (the prop existed, the expectation
  did not), and a success state was hand-built inside a `Modal` where
  `AlertDialogue` was the component.

  Neither doc block was wrong. What was missing is the sentence BETWEEN
  them. `Modal` → `AlertDialogue` for an outcome and `Sheet` for a phone;
  `AlertDialogue` → `Notification` for anything non-blocking; `Dropdown` ↔
  `TextField` for how errors look; `MenuItem` → `Checkbox` standalone. Each
  also names the props that are EXPECTED rather than merely available.

- **`Sheet`** — a `Modal` on a wide screen, a bottom `Drawer` on a phone.
  They are already the same card on the same Base UI Dialog, so this is a
  pairing rather than a third component: one set of props, one place that
  decides which shell they land in. Every product with dialogs wants it, and
  without it each one re-implements the same twenty lines (Tej, 2026-09-22).

  ⚠️ The breakpoint is read with `useSyncExternalStore` (`useMediaQuery`,
  also exported), not an effect. On an effect this renders as a modal for a
  frame and then becomes a sheet — a visible flash of the wrong shape, on a
  phone, which is exactly where it matters. Verified: the correct shell on
  the first painted frame at 1200 and at 390.

  ⚠️ **It holds the open state itself, even uncontrolled.** Each shell owns
  its own otherwise, so crossing the breakpoint while open unmounted the
  modal and mounted a CLOSED drawer — the dialog shut itself the moment
  somebody resized a window past 768px. Verified: open at 1200, resize to
  420, still open as a sheet.

- **A bottom `Drawer` can be SWIPED AWAY.** The `handle` prop drew a 40 × 3
  grab handle and there was no gesture anywhere behind it — an affordance the
  component did not honour, which is worse than having none (Tej,
  2026-09-22). On by default for `side="bottom"` (`swipeToDismiss={false}`
  opts out); ignored on a side drawer.

  Four things it gets right, each of which is a bug if it is missing:

  - **Drag from the handle always; from the body only while the body is
    scrolled to the top.** Otherwise the sheet fights its own scroll and a
    long drawer becomes impossible to read.
  - **Follow the finger with a transform**, not an animation on release. A
    sheet that only moves once you let go is not attached to the finger,
    which is the whole point of the gesture.
  - **Dismiss past roughly a third, OR on a fast flick.** Distance alone
    punishes a quick confident throw; velocity alone fires on a slow nudge.
  - **Listen through `pointercancel`.** iOS sends it the moment it decides a
    gesture was a scroll, and without it the sheet is left mid-drag, half off
    the screen, with no `pointerup` ever coming. A cancelled gesture always
    springs back, never dismisses.

  ⚠️ **`Drawer` now holds its open state even when you do not control it.**
  Base UI owned it before, which meant nothing inside the component could
  close the sheet: a swipe followed the finger, passed the threshold and
  simply sprang back, because `onOpenChange?.()` on an uncontrolled drawer
  calls nobody. The external API is unchanged — `open` still wins when given,
  `onOpenChange` still fires.

  ⚠️ `setPointerCapture` is guarded. It THROWS for a pointer the browser no
  longer considers active, and an exception there aborts the handler and
  leaves the sheet stuck mid-drag with no way back.

  Verified on an iPhone 13 profile with touch emulation, all six: short and
  slow springs back, past a third dismisses, a short flick dismisses,
  `pointercancel` springs back, a drag from a body at the top dismisses, and
  a drag from a SCROLLED body is ignored by the sheet entirely.

- **`TextLink`** — a link inside a run of prose. Not a button, not a nav item:
  the thing a sentence does when it points somewhere. Every Drydock product
  has prose links and none of them should be re-deciding this.

  Dotted at rest, solid on hover, so the affordance sharpens exactly when you
  are aiming at it — a solid underline under body copy competes with the copy.
  `newTab` draws an ArrowSquareOut and sets `rel="noopener"`, because a link
  that opens a new tab should say so.

  ⚠️ The mark is bound to the last word with a real NON-BREAKING SPACE, so it
  can never wrap onto a line by itself; an arrow alone on a new line reads as
  a rendering fault. And the reason is spelled out for a screen reader, which
  cannot see an arrow.

  It renders a plain `<a>` and takes `render` for a router's own link
  (`render={<Link to="/about" />}`), the same escape hatch `Button` uses —
  Drydock does not depend on a router and should not pick one for a product.
  ⚠️ A `render` element keeps its OWN ref: overwriting it would take away the
  one the caller set.

- **`generic` on `Menu`, `MenuSurface` and `Dropdown` (`genericMenu`).** The
  popup surface was `surface-primary-elevation-1` over `stroke-subtle` with no
  way out — right on a themed panel and wrong on a neutral one, where a green
  popup opening out of a neutral card is the tint sneaking back in through a
  component nobody thought to re-read. Products were overriding it through
  `menuClassName`. Generic is the same surface at `surface-elevation-1` over
  `stroke-neutral-subtle`.

### Fixed

- **A `TextField`'s tooltip help is bound to the INPUT.** The trigger was
  `role="img"` with no `aria-describedby` on the field, so a screen reader
  announced "More information, image" and then met the tooltip as a separate
  thing, unattached to the field it explains. The help is a `Field.Description`
  now — which is what Base UI wires into the control's `aria-describedby` —
  so the label's help reads as the label's help. The trigger is `role="button"`,
  which is what it actually is, and stays focusable. Verified: the input's
  accessible description is the tooltip's own text.

- **An `Accordion`'s title no longer moves when it opens.** The panel column
  was `justify-content: center`, which is right while it holds only a title —
  a single line sits in the middle of the pill — and wrong the moment a panel
  joins it, because centring then re-centres the whole STACK and drags the
  title up with it. On a phone, opening a one-line question jumped its title
  6px in a single frame while everything else eased over half a second, which
  reads as the row being shoved (Tej, 2026-09-22).

  The column packs to the top now and the header takes the closed content box
  as a minimum height, so a one-line title still centres inside exactly the
  space it used to. Measured: closed and open land on the same pixel (0.2px of
  sub-pixel rounding, against 6px before).

- **A wrapped title no longer balloons `Accordion`'s circle.** It was sized to
  the pill's closed height, so a question running to two lines grew the pill
  AND the circle beside it, and that row bulged out of an even list. Capped at
  its size's own button: measured, a two-line title is a 52px pill next to a
  48px circle, where the one-line row beside it is 48 and 48. A long question
  now reads as a long question rather than as a mistake.

- **`base.css` no longer paints the ROOT.** It was `html, body { … }`, and a
  background on the root propagates to the canvas — which then stops the
  body's propagating. So an app whose page colour is `elevation-0` got one
  viewport of its own colour and Drydock's green everywhere below it. Only
  `body` is painted now, which is what lets a product's own background simply
  win.

## 0.1.6 — 2026-09-21

### Added

- **Classic Tab and Classic Tab Bar gain a Display size** (Figma `ClassicTab` State=* Size=Display, node
  4892:26916, and `ClassicTabBar` Size=Display, node 4892:26842). It is NOT a bigger Large — two things change.
  The label leaves Brand Label Text for the **display typeface** at `display-sm-bold`, and the selected underline
  becomes the **Brand Gradient** (`gradient-brand`, the secondary-accent → tertiary-action → splash-1 →
  primary-action ramp) instead of a flat `primary-action`, so it re-themes with the brand. Icons are 24 and the
  tab stands 86 tall against Large's 68. Pass `size="display"` to either; inside a bar the sliding indicator
  carries the gradient and it travels with the selection. Tool Tab and Segmented Control have no Display in
  Figma and are unchanged. The new `ClassicTabSize` type (`TabSize | "display"`) is exported; `TabSize` itself is
  untouched, so nothing existing has to change. It is the tab for a page's own title row, where the tabs are the
  heading rather than navigation inside a panel.

  Worth knowing if you build anything similar: the rest of the set draws its underline as a 2px BORDER on a
  zero-height pseudo-element. Keeping that border while setting `h-[2px]` would leave the padding box
  zero-height under `box-sizing: border-box`, and a gradient paints into the PADDING box — so it renders nothing
  at all, while a background colour in the same place still shows. Display's underline drops the border and
  makes the 2px real content instead. The measured height is identical either way.

### Changed

- The site's Text Field demo uses `bryan@drydock.design` as its email placeholder instead of the template's
  `olivia@untitledui.com`.

## 0.1.5 — 2026-09-20

### Added

- **Text Field gains `multiline`** — a textarea that GROWS with its content instead of a single-line input, so
  the whole value stays visible however many lines it takes. `rows` sets the starting height and `maxRows` caps
  it, after which the box scrolls. The box switches to `items-start` so leading / trailing icons align to the
  first line rather than floating to the middle, and the control is `resize-none` because its height is already
  its content's. Everything else — label, tooltip, helper, error, sizes, states — is unchanged. (Dock had been
  hand-copying `textFieldBoxStyles` onto its own textarea for the task title; Tej, 2026-09-20.)
- **Menu Item gains `destructive`** — `status-error` ink with a `surface-error` hover and highlight wash, matching
  a destructive Button's tertiary hierarchy. Selected state is deliberately untouched: a destructive row is an
  action, not a choice you sit on. Four projects were reaching for `className="text-status-error"`. (Tej,
  2026-09-20.)
- **Side Nav gains `divider`** — `false` removes the rule under the items. A rail with no footer and no collapse
  toggle has nothing to divide from. (Tej, 2026-09-20.)
- **Tool Tab and Tool Tab Bar gain an XSmall size** (Figma `ToolTab/Horizontal` Size=XSmall, node 4881:11843, and
  `ToolTabBar` Size=Xsmall, node 4881:11780). One step below Small, for dense tool palettes like a rich-text
  toolbar: the tab is `p-sm gap-2xs` with Brand Label Text/Xs and both icons at 16, so it stands 42 tall (90 wide
  with a label) against Small's 48; the tray tightens to `p-2xs gap-2xs`, making the bar 50 tall instead of 64.
  Pass `size="xs"` to either. Classic Tab and Segmented Control are unchanged — Figma draws no XSmall for them —
  and `ToolTab/Vertical` has no XSmall tile either, so a vertical tab at `xs` renders the Small tile. The new
  `ToolTabSize` type (`TabSize | "xs"`) is exported; `TabSize` itself is untouched, so nothing existing has to
  change. (Built for Dock's rich-text editor, 2026-09-19.)

### Fixed

- **Bottom Nav divides evenly between its items, whatever the count.** It spaced them apart inside a `3xl` side
  inset, which reads right at the four the Figma draws but strands two in opposite corners. Every item now takes
  an equal share of the full width and centres itself in it — which also reproduces the Figma's four (drawn at
  32 / 131 / 231 / 330 in a 393 bar; equal quarters put their centres within ~2px of those). (Tej, 2026-09-20,
  from Dock's two-item bar.)
- **A Menu caps itself to the room it has and scrolls.** The popup carried `overflow-clip` for its rounded
  corners, so a long list was silently clipped rather than scrolled, and a caller capping the height had to beat
  that clip with an unlayered override. The popup now takes Base UI's `--available-height` as its max and scrolls
  inside it. (Tej, 2026-09-20; Dock had a `.menu-fit` hack for its colour menu.)
- **A collapsed Side Nav item is square at every density.** The hidden label was zero-WIDTH but still one line
  TALL, and at loose density that line out-grew the 40 icon and stretched the 72 circle into a 71×74 oval. The
  label is now `h-0` while collapsed. (Tej, 2026-09-20.)

### Changed

- **Search Bar's ⌘K binding is documented as a claim on the key.** A bar left on its defaults installs a global
  ⌘K / Ctrl+K listener, which silently takes the shortcut from an app that already owns it. The behaviour is
  unchanged — `shortcut={false}` drops badge and binding together, `bindShortcut={false}` keeps the badge as a
  hint the app honours itself — but the prop docs now say so plainly. (Dock's ⌘K is New Task and a notes search
  bar was swallowing it; Tej, 2026-09-20.)
- **The Y-axis density rule now says to ask.** The skill, the install doc and the house rules in `drydock.json`
  stated flatly that vertical padding and gaps use the density scale. A design that specifies a fixed vertical
  value instead is making a real decision — that element holds its height when the reader changes `data-density` —
  and several Drydock components already do exactly that behind a documented `spacing-axis` lint exemption. The
  guidance now tells an agent to surface that case to the design owner rather than silently converting it or
  silently keeping it. (Tej, 2026-09-20, after the XSmall Tool Tab came in as uniform `p-sm`.)
- **Type sizing is guidance, not a floor.** The agent skill, the install doc and the house rules written into
  `drydock.json` framed a 14px minimum as a rule. They now say plainly that the sizes come from the design, and
  that the fallback only applies when there is no design to read. (Tej, 2026-09-19.)

## 0.1.4 — 2026-09-19

### Fixed

- **Text no longer disappears while a font loads.** None of the 37 `@font-face` rules declared `font-display`, so the
  browser used its default block period — up to three seconds where text using a face that is not cached yet renders
  as nothing at all. It showed up worst on a brand or theme switch, which re-points every composite text class at a
  different family at once: the whole page went wordless for a beat while the icons and surfaces stayed put. Every
  face in `fonts.css` and `fonts-commercial.css` now declares `font-display: swap`, so text paints immediately in the
  fallback and re-paints when the real face arrives. (Found in Dock, 2026-09-19: switching to CombJelly in light
  reproduced it every time.)

## 0.1.3 — 2026-09-16

### Added

- **`drydock.json`** — a machine-readable index of the system, generated at build time and shipped in the package.
  One file naming every token and the Tailwind utilities it spells, every composite text style and shadow, the brands,
  themes and densities, every component with its own props, their types and their documentation, and the house rules.
  Read it at `node_modules/drydock-design-system/drydock.json`, or import it:
  `import index from 'drydock-design-system/drydock.json' with {type: 'json'}`. It is written from the same outputs the
  package ships, so it always describes the version installed — the thing a hosted index could not promise. An agent
  that reads it first stops guessing class names; `where` points at the files that hold the values.
- **An ESLint plugin** at `drydock-design-system/eslint`, enforcing the four rules that get broken quietly: raw colours,
  spaces and radii (`drydock/no-raw-values`), type assembled by hand instead of one composite class
  (`drydock/use-text-styles`), density on the horizontal axis or a pinned vertical one (`drydock/spacing-axis`), and
  class names built by interpolation, which Tailwind never sees (`drydock/literal-class-names`). Add
  `drydock.configs.recommended` to your `eslint.config.js`; every rule takes `{allow: [...]}` for the names your project
  has decided are right as written. Section 8 of the README has the setup.

### Fixed

- Found by running that plugin over Drydock itself: the side drawer padded its top through density and its bottom
  without it, the search bar put density on its horizontal padding, and the Colors, Elevation, Cards, Navigation and
  Builder pages pinned vertical padding that should follow the user's density setting. All identical at the default
  density; `tight` and `loose` now reach them. Three site pages set a weight by hand instead of using the composite
  bold class at the size they sit in.

## 0.1.2 — 2026-09-15

**If you update, read this first.** CJ Lights now take their colors from the brand they sit in. CombJelly keeps its own
palette; under every other brand the pills paint in that brand's tokens instead. Pass `fills` to pin them.

### Components

- A disabled control dims even when it keeps focus. Base UI swaps the native attribute for `aria-disabled` in that case, so the `:disabled` selector alone stopped matching and Buttons, Chips and interactive Cards painted as if they were live.
- Modals cap to the viewport that is actually on screen and scroll in the body only, so a tall one no longer runs under mobile Safari's bars or feels like a box inside a box. `ModalCard` takes `overlay` to put the opaque base under the glass when a bare card sits over busy or light artwork.
- Tooltips open on a tap wherever the pointer is coarse. On a touch screen there is no hover, so they never opened at all.
- Accordion titles wrap instead of truncating, and an accordion in a narrow container steps down to the size that fits — measured off the element, so it holds in a sidebar or a split, not just on a phone. `responsive={false}` pins the size.
- CJ Lights are brand-aware (see above): `--dd-cj-light-1…18` in `styles/base.css`, declared for every brand but CombJelly.

### Accessibility

- A loading button keeps its name for screen readers; hiding the label to make room for the spinner hid it from assistive tech too.
- A Dropdown's popup is a dialog and is now named. A Search Bar's landmark is named, so two on a page are distinguishable, and `MenuSurface` takes a `searchLabel` for the bar it builds itself.
- Those names are applied after the props spread, or an optional label forwarded as `undefined` blanks them.
- `mist-shadow-heavy` is gone. `mist-shadow-glow` has the same definition if you want that look.

### Tests

- `npm test` renders every story in a real browser with axe enforced; it was report-only before. Needs `npx playwright install chromium` once per machine.

### The site and the Builder

- A custom brand's stroke follows its own primary. It is a composed token, so the value the Builder set was ignored and every custom brand drew its inputs, dropdowns, cards and menu edges in the starting brand's color. Saved brands correct themselves; re-export any bundle downloaded before this.
- Adding a brand to the site selects it. Advanced Color Mapping and Upload Fonts say "Coming soon" in visible copy rather than a hover tooltip.
- Mobile: the demo scroller used an explicit width, which cancelled the negative margins it depends on, so every exhibit rendered in a window 96px narrower than its card. That was clipping tab bars, starving the snackbar's copy and breaking the inputs and filter rows.
- The hub tab row is sticky, navigation resets the scroll to the top, and Safari repaints the header when the theme flips.
- The homepage's sail image is a 394 KB WebP instead of a 16 MB PNG, and hub pages, hero graphics and the Builder load on demand: a first visit downloads a quarter of the script it used to.
- The Navigation game asks for a hundred containers at twice the spawn rate, never spawns one that would seal the last way through, and pauses on a click inside the card.

## 0.1.1 — 2026-09-10

- Site: live at drydock.design (and www), with the workers.dev address kept as a fallback.
- Site: product analytics (PostHog, cookieless, no banner) with a typed event map, page views per route, switcher / tab / section / demo events, the Builder funnel, the game, Storybook, a Worker that counts tarball downloads and npm's daily downloads, a privacy page, and `npm run verify:analytics`. The package itself still ships no telemetry.
- Package: source maps no longer ship (the compiled modules are readable as they are); the `repository` field is gone since the repo is private; the token snapshots stay out of the tarball.
- Docs: the install guide, the skill and the Builder export lead with `npm install drydock-design-system`.
- Storybook: every component page now carries usage guidelines (when to use, when not to and what instead), do-and-don't recommendations, content rules, accessibility notes with the keyboard map, and related links; Accordion, Drydock Logo and Light Loader gained full pages; import examples use the package name; section headings in Title Case.
- Site: demo button labels and section titles in Title Case; the Cards and Accordions exhibits carry real copy instead of Lorem ipsum; the Builder's example page copy fixed; a 404 page; per-page titles; a Storybook link in the header; social and search meta.

## 0.1.0 — 2026-09-09

First release on npm.

- Tokens for six brands (Drydock, DD Mono Sharp, CombJelly, DeadByte, Lyfeboat, Swaytide), light and dark themes, three densities, desktop and mobile breakpoints.
- Components on Base UI: Button, IconButton, Chip, FilterRow, TextField, VerificationCode, SearchBar, Toggle, Menu, MenuItem, Dropdown, the Tabs family, Card, Modal, Drawer, Accordion, Tooltip, Snackbar, AlertBanner, AlertDialogue, TopNav, SideNav, NavSideDrawer, BottomNav, IsoNav, Loader, LightLoader, the brand marks and CJ Lights.
- `drydock.css` for Tailwind v4 projects and `drydock.compiled.css` for projects without Tailwind; the open-license fonts self-hosted; the Tailwind v3 preset.
- The install guide (README) and the Drydock agent skill.
