import {FIRST_ANCHOR, FIRST_COMPONENT} from 'virtual:hub-tabs'

/**
 * The site's pages, as every header and nav drawer link them (components/SiteHeader.tsx): one list, so the menu is the
 * same on every page (Tej's pick "Every Page", 2026-12-21). Hubs link straight to their first tab (pages/hubs.ts, read
 * by vite.config.ts's hubTabs): `/anchors` and `/components` only redirect there. `match` is what lights the link.
 *
 * - `iso`: the Iso Nav column draws it (src/Components/DDWebsiteComponents/IsoNavItems.tsx), so a hub page's bar, which
 *   has that column beside it, leaves it out; the drawer and the Builder's bar have every page.
 * - `document`: a page the app doesn't have (the usage guides are static pages, scripts/guide-pages.mjs), so a plain
 *   link that loads it, never the router's.
 */
export type SitePage = {to: string; match: string; label: string; iso?: boolean; document?: boolean}

export const SITE_PAGES: SitePage[] = [
    {to: '/', match: '/', label: 'Home', iso: true},
    {to: `/anchors/${FIRST_ANCHOR}`, match: '/anchors', label: 'Anchors', iso: true},
    {to: `/components/${FIRST_COMPONENT}`, match: '/components', label: 'Components', iso: true},
    {to: '/docs', match: '/docs', label: 'Usage Guides', document: true},
    {to: '/playground', match: '/playground', label: 'Playground', iso: true},
]

/** Whether a page's link is lit at this address: its own path or one under it (`/docs/button` lights Usage Guides). */
export const isPageActive = (match: string, pathname: string) => (match === '/' ? pathname === '/' : pathname === match || pathname.startsWith(`${match}/`))

/** The component reference, built into the site under /storybook/ (scripts/build-site.mjs). */
export const STORYBOOK_URL = '/storybook/'

/** The repository. */
export const GITHUB_URL = 'https://github.com/wtejeda3329/Drydock'
