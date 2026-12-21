import {lazy, type ComponentType} from 'react'
import {speculate} from '../chunkReload'
import {eagerLazy} from '../eagerLazy'

/** Every Components page shares the template base (card + offset drydock + grain); each page's own layer lands on top of it. */
const COMPONENT_PAGES = ['buttons', 'navigation', 'tabs-toolbars', 'cards', 'forms', 'modals', 'accordions', 'menus', 'chips', 'notifications', 'loading', 'tooltips']

type Graphic = ComponentType<{className?: string}>

/** The heroes that load on demand, by `${hub}/${page}`. */
const LOADERS: Record<string, () => Promise<{default: Graphic}>> = {
    'anchors/icons': () => import('./IconsHero').then((m) => ({default: m.IconsHero})),
    'anchors/tokens': () => import('./TokensHero').then((m) => ({default: m.TokensHero})),
    'anchors/elevation': () => import('./ElevationHero').then((m) => ({default: m.ElevationHero})),
    'anchors/spacing': () => import('./SpacingHero').then((m) => ({default: m.SpacingHero})),
    'anchors/colors': () => import('./ColorsHero').then((m) => ({default: m.ColorsHero})),
    'anchors/typography': () => import('./TypographyHero').then((m) => ({default: m.TypographyHero})),
    'components/buttons': () => import('./ButtonsHero').then((m) => ({default: m.ButtonsHero})),
    'components/tabs-toolbars': () => import('./TabsHero').then((m) => ({default: m.TabsHero})),
    'components/forms': () => import('./TextFieldsHero').then((m) => ({default: m.TextFieldsHero})),
    'components/loading': () => import('./LoadingHero').then((m) => ({default: m.LoadingHero})),
    'components/menus': () => import('./MenusHero').then((m) => ({default: m.MenusHero})),
    'components/chips': () => import('./ChipsHero').then((m) => ({default: m.ChipsHero})),
    'components/notifications': () => import('./SnackbarsHero').then((m) => ({default: m.SnackbarsHero})),
    'components/cards': () => import('./CardsHero').then((m) => ({default: m.CardsHero})),
    'components/modals': () => import('./ModalsHero').then((m) => ({default: m.ModalsHero})),
    'components/accordions': () => import('./AccordionsHero').then((m) => ({default: m.AccordionsHero})),
    'components/tooltips': () => import('./TooltipsHero').then((m) => ({default: m.TooltipsHero})),
    'components/navigation': () => import('./NavigationHero').then((m) => ({default: m.NavigationHero})),
}

const loading = new Map<string, Promise<{default: Graphic}>>()
const load = (key: string) => {
    let promise = loading.get(key)
    if (!promise) {
        promise = LOADERS[key]!()
        promise.catch(() => loading.delete(key))
        loading.set(key, promise)
    }
    return promise
}

/** The bare template, for a Components page without a hero of its own yet. Lazy like the heroes: the drydock drawings
 *  behind it are 55 KB, which the Hub page's own chunk (and so every Anchors page) carried for nothing (the audit,
 *  2026-12-19); each hero brings them with its own code. */
const ComponentsHero = lazy(() => import('./ComponentsHero').then((m) => ({default: m.ComponentsHero as Graphic})))

const HEROES = Object.fromEntries(Object.keys(LOADERS).map((key) => [key, eagerLazy(() => load(key))]))

/** Hero graphics by `${hub}/${page}`; pages without one keep the placeholder. Plan: docs/site-graphics-plan.md. */
export const GRAPHICS: Record<string, Graphic> = {
    ...Object.fromEntries(COMPONENT_PAGES.map(page => [`components/${page}`, ComponentsHero])),
    ...Object.fromEntries(Object.entries(HEROES).map(([key, hero]) => [key, hero.Component])),
}

/** Fetch a page's hero before the page is opened (see `preloadContent`). */
export function preloadGraphic(key: string) {
    const hero = HEROES[key]
    if (hero) speculate(hero.load)
}

/** A page's hero, awaited for a moment before the first render (main.tsx, on wide screens) and before a change of tab
 *  (PageTabs); it shows with the page if it's here by then. */
export const loadGraphic = (key: string) => HEROES[key]?.load()
