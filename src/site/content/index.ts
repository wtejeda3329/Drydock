import {lazy, type ComponentType} from 'react'
import {speculate} from '../chunkReload'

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
    'components/text-fields': () => import('./components/TextFields'),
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

/** `${hub}/${tab}` → the page's sections. Pages missing here render the structural placeholder. */
export const CONTENT: Record<string, ComponentType> = Object.fromEntries(Object.keys(LOADERS).map((key) => [key, lazy(() => load(key))]))

/**
 * Fetch a page's code before it is opened (a tab hovered or focused, or the browser idle), so a change of tab never
 * waits on the network (Tej, 2026-12-10, the tab bar's performance pass). Unknown keys do nothing.
 */
export function preloadContent(key: string) {
    if (LOADERS[key]) speculate(() => load(key))
}
