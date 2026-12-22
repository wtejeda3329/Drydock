import {FIRST_ANCHOR, FIRST_COMPONENT} from 'virtual:hub-tabs'

/**
 * The site's pages, as its header and nav drawer link them (components/SiteHeader.tsx). Hubs link straight to their
 * first tab (pages/hubs.ts, read by vite.config.ts's hubTabs): `/anchors` and `/components` only redirect there. `match`
 * is what lights the link.
 */
export const SITE_PAGES = [
    {to: '/', match: '/', label: 'Home'},
    {to: `/anchors/${FIRST_ANCHOR}`, match: '/anchors', label: 'Anchors'},
    {to: `/components/${FIRST_COMPONENT}`, match: '/components', label: 'Components'},
    {to: '/playground', match: '/playground', label: 'Playground'},
]

/** Whether a page's link is lit at this address. */
export const isPageActive = (match: string, pathname: string) => (match === '/' ? pathname === '/' : pathname.startsWith(match))

/** The component reference, built into the site under /storybook/ (scripts/build-site.mjs). */
export const STORYBOOK_URL = '/storybook/'

/** The repository. */
export const GITHUB_URL = 'https://github.com/wtejeda3329/Drydock'
