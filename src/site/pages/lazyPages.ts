import {getBuilderState} from '../builder/store'
import {HEADER_CONTROLS} from '../components/SiteHeader'
import {speculate} from '../chunkReload'
import {loadContent} from '../content'
import {eagerLazy} from '../eagerLazy'
import {loadGraphic} from '../graphics'

/**
 * The home page, the hubs and the Builder load as their own chunks, so the site's first script holds only the shell
 * (header, nav, switchers) and a phone paints sooner (the audit, 2026-12-19: the one 715 KB script kept a phone on slow
 * 4G blank for 4.7 s). Each built page's HTML asks for its own chunks while that script downloads (vite.config.ts:
 * routePreload), main.tsx waits for them before the first render (`loadRoute`), and Layout's Suspense keeps the page
 * on screen while the next one's code arrives, so nothing flashes on a click.
 */
const home = eagerLazy(() => import('./HomePage'))
const hub = eagerLazy(() => import('./HubPage'))
const builder = eagerLazy(() => import('../builder/BuilderPage'))
/** The brand, theme and density switchers (menus, a searchable dropdown, a toolbar): on a phone they live in the nav
 *  drawer, so their code waits until the page has settled; from `md` up they're in the header and load with the page. */
const controls = eagerLazy(() => import('../components/SiteControls').then((m) => ({default: m.SiteControls})))
/** The home page's layered D (its D4 alone is 365 KB of paths): its section only shows from `lg` up, so a phone never
 *  loads it; a wider screen loads it with the page. */
const layeredD = eagerLazy(() => import('../../Components/DDWebsiteComponents/DrydockLayeredD'))

export const HomePage = home.Component
export const HubPage = hub.Component
export const BuilderPage = builder.Component
export const SiteControls = controls.Component
export const DrydockLayeredD = layeredD.Component

/** Tailwind's `lg` (64rem): the Iso Nav column, the heroes' preloads and the home page's layered D start here. */
export const WIDE = '(min-width: 64rem)'

/** Where the switchers move from the nav drawer into the header (components/SiteHeader.tsx). */
export {HEADER_CONTROLS}

/** Fetch the hubs and the home page once the page has settled, so the first click to another page waits for nothing. */
export function preloadPages() {
    speculate(hub.load)
    speculate(home.load)
}

/** The switchers, right after the first render: on a phone they're in the nav drawer, which a visitor can open as soon
 *  as the page shows (from `md` up they came with the page and this does nothing). */
export const preloadControls = () => speculate(controls.load)

/**
 * The code the page at `pathname` shows first: its page and its sections, and on a screen from `lg` up (where the HTML
 * preloads it too) its hero, waited for up to 300 ms past the rest: React would hold a hero that arrived later back by
 * that much anyway. On a phone the hero comes after the words. Never rejects: a chunk that fails is the page's to report.
 */
export function loadRoute(pathname: string): Promise<unknown> {
    const path = pathname.replace(/\/+$/, '') || '/'
    const [, top, tab] = path.split('/')
    const quiet = (p: Promise<unknown> | undefined) => (p ?? Promise.resolve()).catch(() => undefined)
    const header = window.matchMedia?.(HEADER_CONTROLS).matches ? quiet(controls.load()) : Promise.resolve()
    return Promise.all([header, loadPage(path, top, tab, quiet)])
}

function loadPage(path: string, top: string | undefined, tab: string | undefined, quiet: (p: Promise<unknown> | undefined) => Promise<unknown>): Promise<unknown> {
    const wide = Boolean(window.matchMedia?.(WIDE).matches)
    if (path === '/') return Promise.all([quiet(home.load()), wide ? quiet(layeredD.load()) : undefined])
    if (path === '/playground') return Promise.all([quiet(builder.load()), window.matchMedia?.(HEADER_CONTROLS).matches ? displayFace() : undefined])
    if ((top === 'anchors' || top === 'components') && tab) {
        const key = `${top}/${tab}`
        const hero = wide ? quiet(loadGraphic(key)) : undefined
        const page = Promise.all([quiet(hub.load()), quiet(loadContent(key))])
        return hero ? page.then(() => Promise.race([hero, new Promise((done) => setTimeout(done, 300))])) : page
    }
    return Promise.resolve()
}

/**
 * The Builder's display face in bold (the brand being built's: Refrigerator Deluxe unless it was changed), waited for
 * up to 600 ms. From `md` up its title and its buttons share a row: in the wider fallback face the buttons
 * wrapped under the title, and when the face arrived they jumped up beside it and the whole page moved up 64 px (a
 * layout shift of 0.42 on a desktop; the audit, 2026-12-19). The built HTML asks for the default face's file early
 * (vite.config.ts), so this rarely waits at all. A phone stacks the two either way and doesn't wait.
 */
function displayFace(): Promise<unknown> {
    const family = getBuilderState().type.display.replace(/["\\]/g, '')
    const face = document.fonts.load(`700 1em "${family}"`).catch(() => undefined)
    return Promise.race([face, new Promise((done) => setTimeout(done, 600))])
}
