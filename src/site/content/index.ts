import {type ComponentType} from 'react'
import {speculate} from '../chunkReload'
import {eagerLazy} from '../eagerLazy'

/** `${hub}/${tab}` → the code for the page's sections, loaded on demand. */
const LOADERS: Record<string, () => Promise<{default: ComponentType}>> = {
    'anchors/tokens': () => import('./anchors/Tokens'),
    'anchors/colors': () => import('./anchors/Colors'),
    'anchors/typography': () => import('./anchors/Typography'),
    'anchors/spacing': () => import('./anchors/Spacing'),
    'anchors/elevation': () => import('./anchors/Elevation'),
    'anchors/icons': () => import('./anchors/Icons'),
    'components/buttons': () => import('./components/Buttons'),
    'components/navigation': () => import('./components/Navigation'),
    'components/tabs-toolbars': () => import('./components/Tabs'),
    'components/cards': () => import('./components/Cards'),
    'components/forms': () => import('./components/TextFields'),
    'components/modals': () => import('./components/Modals'),
    'components/accordions': () => import('./components/Accordions'),
    'components/menus': () => import('./components/Menus'),
    'components/chips': () => import('./components/Chips'),
    'components/notifications': () => import('./components/Notifications'),
    'components/loading': () => import('./components/Loading'),
    'components/tooltips': () => import('./components/Tooltips'),
}

const loading = new Map<string, Promise<{default: ComponentType}>>()
/** One import per page, shared by the page and by `preloadContent`. */
const load = (key: string) => {
    let promise = loading.get(key)
    if (!promise) {
        promise = LOADERS[key]!()
        // A failed load (offline) is forgotten, so the next attempt fetches again.
        promise.catch(() => loading.delete(key))
        loading.set(key, promise)
    }
    return promise
}

const PAGES = Object.fromEntries(Object.keys(LOADERS).map((key) => [key, eagerLazy(() => load(key))]))

/** `${hub}/${tab}` → the page's sections. Pages missing here render the structural placeholder. */
export const CONTENT: Record<string, ComponentType> = Object.fromEntries(Object.entries(PAGES).map(([key, page]) => [key, page.Component]))

/** A page's sections, awaited before the first render (main.tsx) and before a change of tab (PageTabs), so they show
 *  with the page instead of after it. */
export const loadContent = (key: string) => PAGES[key]?.load()

/**
 * Fetch a page's code before it is opened (a tab hovered or focused, or the browser idle), so a change of tab never
 * waits on the network (Tej, 2026-12-10, the tab bar's performance pass). Unknown keys do nothing.
 */
export function preloadContent(key: string) {
    const page = PAGES[key]
    if (page) speculate(page.load)
}
