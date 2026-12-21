import {
    AppWindowIcon,
    BellIcon,
    IdentificationCardIcon,
    MusicNoteIcon,
    InfoIcon,
    CompassRoseIcon,
    CoinsIcon,
    CursorClickIcon,
    ListDashesIcon,
    SwatchesIcon,
    RulerIcon,
    IslandIcon,
    SpinnerGapIcon,
    StackIcon,
    TabsIcon,
    PokerChipIcon,
    TextAaIcon,
    TextboxIcon,
} from '@phosphor-icons/react'
import type {PageHeroProps} from '../components/PageHero'
import type {PageTabDef} from '../components/PageTabs'

export type HubPage = PageTabDef & {
    title: string
    description: string
    hero: Pick<PageHeroProps, "layout" | "graphicSide" | "eyebrow">
    /** Animate an ellipsis after the title ("Loading…"). */
    ellipsis?: boolean
}

/** Figma DD Site → Anchors tab bar order, plus Spacing & Sizing (Tej 2026-09-08: the missing anchor page). Copy = Figma hero text. */
export const ANCHOR_PAGES: HubPage[] = [
    {value: "tokens", label: "Tokens", icon: CoinsIcon, title: "Design Tokens", description: "Design tokens define what makes up each and every component within an interface. They start within the Figma designs and the very same tokens are used in final code.\n\nThese tokens allow for a dynamic design system that makes it easy to change the brand, content density, size of responsive elements, and light/dark mode without additional effort.", hero: {layout: "single", graphicSide: "right"}},
    {value: "colors", label: "Colors", icon: SwatchesIcon, title: "Colors", description: "Drydock features a color system that is designed to celebrate more color use than a typical design system. This helps brands stand out and build their own unique voice in the perennial sea of sameness.", hero: {layout: "split", graphicSide: "left", eyebrow: "Anchors"}},
    {value: "typography", label: "Typography", icon: TextAaIcon, title: "Typography", description: "The Drydock typography system is a versatile and organized set of styles that helps ensure all content is clean and aesthetically satisfying, but above all else, easily readable.", hero: {layout: "split", graphicSide: "right", eyebrow: "Anchors"}},
    {value: "spacing", label: "Spacing & Sizing", icon: RulerIcon, title: "Spacing & Sizing", description: "Every distance and radius in Drydock comes from one four-point scale, so layouts stay proportional across brands - and density and breakpoints re-tune that scale for the moment without touching a single component. Controls sit on a fixed height scale of their own, so a button is just as tall in every brand, density, and breakpoint.", hero: {layout: "split", graphicSide: "left", eyebrow: "Anchors"}},
    {value: "elevation", label: "Elevation", icon: StackIcon, title: "Elevation", description: "Elevation is how the UI visually distinguishes different surfaces on the Z-axis. If every component had the same “elevation”, interfaces would have less contrast and visual hierarchy would be harder to identify.", hero: {layout: "split", graphicSide: "left", eyebrow: "Anchors"}},
    {value: "icons", label: "Icons", icon: IslandIcon, title: "Icons", description: "We are currently in the process of building out our own bespoke icon set. In the meantime, we are happily utilizing Phosphor Icons for all brands using Drydock.\n\nPhosphor has a flexible selection of weights and styles for their icons, as well as good documentation on how to create custom icons to match the existing set.\n\nEvery Drydock component uses Phosphor's Light weight by default, sizes its icons to match the control they sit in, and colors them with the same token as the text beside them. This means icons follow each brand and theme on their own, all the way from Figma to React and SwiftUI.", hero: {layout: "single", graphicSide: "right", eyebrow: "Anchors"}},
]

/**
 * Figma DD Site → Components tab bar order (Tej 2026-09-08: Figma order, Buttons first). Copy = Figma hero text. The
 * Forms tab was "Text Fields" until the small set (Tej's pick "Broaden Two Tabs", 2026-12-18): it took the Slider, and
 * Tooltips took the Popover (its address stays `tooltips`). No new pages, so no new heroes.
 */
export const COMPONENT_PAGES: HubPage[] = [
    {value: "buttons", label: "Buttons", icon: CursorClickIcon, title: "Buttons", description: "The affordance that tells a user an action can be taken.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "navigation", label: "Navigation", icon: CompassRoseIcon, title: "Navigation", description: "The highest level of navigation. This component is used to change entire pages/workflows within an app or site.", hero: {layout: "split", graphicSide: "left", eyebrow: "Components"}},
    {value: "tabs-toolbars", label: "Tabs & Toolbars", icon: TabsIcon, title: "Tabs & Toolbars", description: "Tabs are a sub-level of navigation that allow a user to switch contexts within a group of related content, and toolbars hold the tools that act on it.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "cards", label: "Cards", icon: IdentificationCardIcon, title: "Cards", description: "Cards are containers of information and/or actions that help organize a user interface.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "modals", label: "Modals", icon: AppWindowIcon, title: "Modals", description: "A modal is a dialogue that covers the screen and forces a user to interact with it before continuing.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "forms", label: "Forms", icon: TextboxIcon, title: "Forms", description: "The components that let users enter information, whether they type it, pick it from a calendar, or slide to it.", hero: {layout: "split", graphicSide: "left", eyebrow: "Components"}},
    {value: "accordions", label: "Accordions", icon: MusicNoteIcon, title: "Accordions", description: "Accordions are expandable and collapsible components that allow a user to see more information only if they choose to.", hero: {layout: "split", graphicSide: "left", eyebrow: "Components"}},
    {value: "menus", label: "Menus", icon: ListDashesIcon, title: "Menus", description: "Menus allow users to select item(s) from a list of options.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "chips", label: "Chips", icon: PokerChipIcon, title: "Chips", description: "Chips are small UI tags that are used for filtering, info entry, or other actions. Badges look like them, but they only describe what they sit on.", hero: {layout: "split", graphicSide: "left", eyebrow: "Components"}},
    {value: "notifications", label: "Notifications", icon: BellIcon, title: "Notifications", description: "Notifications tell a user what just happened without taking over the screen. Snackbars are temporary alerts that appear at the bottom of the screen after a trigger event; alert banners stay with the page until they are read.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "loading", label: "Loading", icon: SpinnerGapIcon, title: "Loading", ellipsis: true, description: "Loading animations let a user know that the system is running something in the background, and is unable to get them where they need to go just yet.", hero: {layout: "split", graphicSide: "left", eyebrow: "Components"}},
    {value: "tooltips", label: "Tooltips & Popovers", icon: InfoIcon, title: "Tooltips & Popovers", description: "Tooltips are short, descriptive messages that appear when users hover, focus, or tap on an element (often a “?” or “i” icon). Popovers hold a little more: a link, a quick setting, or a short form.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
]

/**
 * Tabs that moved: the old address forwards to the new one, as a 301 at the edge (prerender-site.mjs writes them into
 * `_redirects`) and in the app (HubPage), so a bookmark or a search result never lands on the wrong page.
 */
export const MOVED_PAGES: Record<"anchors" | "components", Record<string, string>> = {
    anchors: {},
    components: {"text-fields": "forms"},
}
