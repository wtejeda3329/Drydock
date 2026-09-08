import {
    AppWindowIcon,
    BellIcon,
    CardsIcon,
    CaretCircleDownIcon,
    ChatCenteredTextIcon,
    CompassIcon,
    CubeIcon,
    CursorClickIcon,
    ListIcon,
    PaletteIcon,
    SmileyIcon,
    SpinnerGapIcon,
    StackIcon,
    TabsIcon,
    TagIcon,
    TextAaIcon,
    TextboxIcon,
} from '@phosphor-icons/react'
import type {PageHeroProps} from '../components/PageHero'
import type {PageTabDef} from '../components/PageTabs'

export type HubPage = PageTabDef & {
    title: string
    description: string
    hero: Pick<PageHeroProps, "layout" | "graphicSide" | "eyebrow">
}

/** Figma DD Site → Anchors tab bar order. */
export const ANCHOR_PAGES: HubPage[] = [
    {value: "tokens", label: "Tokens", icon: CubeIcon, title: "Design Tokens", description: "Design tokens define what makes up each and every component within an interface. They start within the Figma designs and the very same tokens are used in final code.", hero: {layout: "single", graphicSide: "right"}},
    {value: "colors", label: "Colors", icon: PaletteIcon, title: "Colors", description: "Placeholder — the palettes, the semantic layer and how light and dark mode fall out of the brand tokens.", hero: {layout: "single", graphicSide: "left"}},
    {value: "typography", label: "Typography", icon: TextAaIcon, title: "Typography", description: "Placeholder — typefaces per brand, the composite text styles and the density line-height model.", hero: {layout: "split", graphicSide: "right"}},
    {value: "elevation", label: "Elevation", icon: StackIcon, title: "Elevation", description: "Placeholder — surfaces, shadows and blurs.", hero: {layout: "split", graphicSide: "left"}},
    {value: "icons", label: "Icons", icon: SmileyIcon, title: "Icons", description: "Placeholder — Phosphor, Light by default, and the weights each component uses.", hero: {layout: "single", graphicSide: "right"}},
]

/** Figma DD Site → Components tab bar order (Tej 2026-09-08: Figma order, Buttons first). */
export const COMPONENT_PAGES: HubPage[] = [
    {value: "buttons", label: "Buttons", icon: CursorClickIcon, title: "Buttons", description: "The affordance that tells a user an action can be taken.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "navigation", label: "Navigation", icon: CompassIcon, title: "Navigation", description: "Placeholder — top nav, side nav, the drawer and the bottom bar.", hero: {layout: "split", graphicSide: "left", eyebrow: "Components"}},
    {value: "tabs-toolbars", label: "Tabs & Toolbars", icon: TabsIcon, title: "Tabs & Toolbars", description: "Placeholder — classic tabs, tool tabs, segmented controls.", hero: {layout: "single", graphicSide: "right", eyebrow: "Components"}},
    {value: "cards", label: "Cards", icon: CardsIcon, title: "Cards", description: "Placeholder — the glass surface and what sits on it.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "forms", label: "Forms", icon: TextboxIcon, title: "Forms", description: "Placeholder — text fields, verification codes, search.", hero: {layout: "split", graphicSide: "left", eyebrow: "Components"}},
    {value: "modals", label: "Modals", icon: AppWindowIcon, title: "Modals", description: "Placeholder — modals, drawers and alert dialogues.", hero: {layout: "single", graphicSide: "left", eyebrow: "Components"}},
    {value: "accordions", label: "Accordions", icon: CaretCircleDownIcon, title: "Accordions", description: "Placeholder — the connector accordion.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "menus", label: "Menus", icon: ListIcon, title: "Menus", description: "Placeholder — menu items, menus and dropdowns.", hero: {layout: "split", graphicSide: "left", eyebrow: "Components"}},
    {value: "chips", label: "Chips", icon: TagIcon, title: "Chips", description: "Placeholder — chips and the filter row.", hero: {layout: "single", graphicSide: "right", eyebrow: "Components"}},
    {value: "snackbars", label: "Snackbars", icon: BellIcon, title: "Snackbars", description: "Placeholder — snackbars, alert banners, notifications.", hero: {layout: "split", graphicSide: "right", eyebrow: "Components"}},
    {value: "loading", label: "Loading", icon: SpinnerGapIcon, title: "Loading", description: "Placeholder — the loader and the CJ Lights strip.", hero: {layout: "split", graphicSide: "left", eyebrow: "Components"}},
    {value: "tooltips", label: "Tooltips", icon: ChatCenteredTextIcon, title: "Tooltips", description: "Placeholder — tooltips and the label rule for unlabelled controls.", hero: {layout: "single", graphicSide: "right", eyebrow: "Components"}},
]
