import type {PostHog} from 'posthog-js'

/**
 * Site analytics — the one place drydock.design talks to PostHog (docs: the analytics plan, 2026-09-09).
 *
 * Cookieless and anonymous by design: `persistence: 'memory'` (identity lives for one visit in the tab, nothing is
 * written to cookies or storage), no autocapture, no session replay, no surveys, no feature flags, and the events
 * below are the only ones that exist. ★ With Do Not Track or Global Privacy Control on, PostHog is never started, so
 * not one request leaves (its own `respect_dnt` still fetched its config, the web-vitals script and /flags, with a
 * generated id and the timezone; /privacy promises "If your browser sends it, the site sends nothing"). Every event carries the common properties (brand, theme, density, viewport,
 * versions, `internal`) through `register`. Without `VITE_POSTHOG_KEY` in the environment, or away from the live site's
 * addresses (`SITE_HOSTS`), the whole module is a no-op, so local development sends nothing. The npm package and the Builder exports never include any of this.
 *
 * `?internal=1` once on a device marks its traffic `internal: true` (the one flag kept in local storage, holding nothing
 * about the visitor); every dashboard filters it out. `?internal=0` clears it.
 */

/** Every event the site can send, with its properties. Adding an event means adding it here first. */
export type AnalyticsEvents = {
    // site
    section_viewed: {page: string; section: string}
    hub_tab_switched: {hub: string; from: string; to: string; via: 'tab_bar' | 'drawer' | 'iso_nav'}
    brand_switched: {from: string; to: string; source: 'header' | 'drawer'}
    theme_switched: {from: string; to: string; source: 'header' | 'drawer'}
    density_switched: {from: string; to: string; source: 'header' | 'drawer'}
    demo_interacted: {page: string; component: string; action: string}
    storybook_opened: {from: 'header' | 'drawer' | 'docs_link'}
    github_opened: {from: 'header' | 'drawer'}
    not_found_viewed: {path: string; referrer: string}
    client_error: {message: string; page: string; stack_head: string}
    // builder
    builder_opened: {welcome_shown: boolean; has_saved_brands: boolean}
    builder_welcome_dismissed: {via: 'start' | 'close'}
    builder_changed: {field: string; first: boolean}
    builder_palette_picked: {role: string; palette: string}
    builder_typeface_picked: {role: string; face: string; license: 'open' | 'commercial'; caps?: boolean}
    builder_style_picked: {setting: 'corners' | 'density' | 'shadow'; value: string}
    builder_logo_uploaded: {size_kb: number}
    builder_previewed: Record<string, never>
    builder_added_to_site: Record<string, never>
    builder_exported: {slug_length: number; fonts_bundled: number; commercial_fonts: number; has_logo: boolean; files: number; size_kb: number}
    builder_brand_saved: {saved_count: number}
    builder_reset: {had_changes: boolean}
    // package
    iso_nav_downloaded: {from: 'win_modal' | 'rules_card' | 'wrecked_card'}
    // game
    game_rules_viewed: {unlocked_before: boolean}
    game_started: {attempt: number; input: 'mouse' | 'touch'}
    game_wrecked: {dodges: number; stage: 1 | 2 | 3; duration_s: number}
    game_won: {duration_s: number; attempt: number}
    game_abandoned: {dodges: number; stage: 1 | 2 | 3}
    // storybook
    storybook_toolbar_used: {control: 'brand' | 'theme' | 'density'; value: string}
}
export type AnalyticsEvent = keyof AnalyticsEvents

const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
const HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com'
const INTERNAL_KEY = 'dd-internal'

let ready = false
/** PostHog itself, once its code has arrived: it loads after the page has (initAnalytics), not with the site's first
 *  script, which it made 95 KB (compressed) heavier for every visitor, those who never send anything included (the audit, 2026-12-19). */
let posthog: PostHog
/** initAnalytics has run (PostHog may still be on its way). */
let started = false
/** Events sent before PostHog started (a page's mount effect runs before Layout's, which starts it), sent once it has. */
let queue: (() => void)[] = []

/** Do Not Track (any of the places browsers have put it) or Global Privacy Control. */
function optedOut() {
    if (typeof navigator === 'undefined') return false
    const n = navigator as Navigator & {msDoNotTrack?: string; globalPrivacyControl?: boolean}
    const dnt = n.doNotTrack ?? n.msDoNotTrack ?? (window as Window & {doNotTrack?: string}).doNotTrack
    return dnt === '1' || dnt === 'yes' || n.globalPrivacyControl === true
}

/**
 * The live site's own addresses. Anywhere else (a dev server, a Storybook sweep or a preview build on localhost, all
 * reading the same .env) sends nothing: they sent real events until the security review (2026-12-17). The analytics
 * proof, which builds with a stand-in key and blocks the network, opts in with VITE_ANALYTICS_ANY_HOST=1.
 */
const SITE_HOSTS = ['drydock.design', 'www.drydock.design']
const onSite = () => SITE_HOSTS.includes(window.location.hostname) || import.meta.env.VITE_ANALYTICS_ANY_HOST === '1'

/** Whether anything can ever be sent from this page: a key, a browser on the live site, and no opt-out. Read once. */
const enabled = Boolean(KEY) && typeof window !== 'undefined' && onSite() && !optedOut()

/** Send now if PostHog is up, or keep it until it is (and never, when nothing can be sent). */
function send(fn: () => void) {
    if (ready) fn()
    else if (enabled && queue.length < 100) queue.push(fn)
}

/** Phone / tablet / desktop from the width, not the user agent. */
export const viewportClass = () => (typeof window === 'undefined' ? 'desktop' : window.innerWidth < 768 ? 'phone' : window.innerWidth < 1024 ? 'tablet' : 'desktop')

function readInternalFlag(): boolean {
    try {
        const q = new URLSearchParams(window.location.search).get('internal')
        if (q === '1') localStorage.setItem(INTERNAL_KEY, '1')
        if (q === '0') localStorage.removeItem(INTERNAL_KEY)
        return localStorage.getItem(INTERNAL_KEY) === '1'
    } catch {
        return false
    }
}

/** Starts PostHog, once. `pageviews: 'manual'` (the site's router sends them) or `'history_change'` (Storybook). */
export function initAnalytics(opts: {pageviews: 'manual' | 'history_change'; app: 'site' | 'storybook'} = {pageviews: 'manual', app: 'site'}) {
    if (started) return
    started = true
    if (!enabled) {
        queue = []
        return
    }
    // Errors from the start: they wait in the queue with everything else until PostHog is up.
    window.addEventListener('error', (e) => track('client_error', {message: String(e.message).slice(0, 200), page: location.pathname, stack_head: String(e.error?.stack ?? '').split('\n').slice(0, 2).join(' ').slice(0, 300)}))
    window.addEventListener('unhandledrejection', (e) => track('client_error', {message: String((e.reason && e.reason.message) || e.reason).slice(0, 200), page: location.pathname, stack_head: String(e.reason?.stack ?? '').split('\n').slice(0, 2).join(' ').slice(0, 300)}))
    // PostHog's code once the page has loaded, so it never competes with the page's own; a failed fetch sends nothing.
    const start = () => { import('posthog-js').then(({default: ph}) => begin(ph, opts)).catch(() => { queue = [] }) }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, {once: true})
}

function begin(ph: PostHog, opts: {pageviews: 'manual' | 'history_change'; app: 'site' | 'storybook'}) {
    posthog = ph
    posthog.init(KEY!, {
        api_host: HOST,
        persistence: 'memory',
        respect_dnt: true,
        // The site has no feature flags: no /flags call (which also carries no remote config; web vitals are asked for below).
        advanced_disable_flags: true,
        autocapture: false,
        capture_pageview: opts.pageviews === 'history_change' ? 'history_change' : false,
        capture_pageleave: true,
        disable_session_recording: true,
        disable_surveys: true,
        capture_performance: {web_vitals: true},
        ip: false,
        person_profiles: 'never',
    })
    posthog.register({
        app: opts.app,
        internal: readInternalFlag(),
        viewport: viewportClass(),
        drydock_version: __DRYDOCK_VERSION__,
        site_commit: __DRYDOCK_COMMIT__,
    })
    window.addEventListener('resize', () => posthog.register({viewport: viewportClass()}))
    // On an internal device the instance is reachable from the console (window.__ddPosthog) for debugging.
    if (readInternalFlag()) (window as unknown as {__ddPosthog?: typeof posthog}).__ddPosthog = posthog
    ready = true
    // What came before the start goes out now, in order (the effects that ran with initAnalytics, Layout's own
    // setCommon among them, came first, so the events carry the brand, theme and density too).
    const early = queue
    queue = []
    queueMicrotask(() => early.forEach((fn) => fn()))
}

/** The properties every event carries; call on every switcher change. */
export function setCommon(props: {brand?: string; theme?: string; density?: string}) {
    mirror('$set_common', props)
    send(() => posthog.register(props))
}

/** A route change: the site sends its own page views so single-page navigation counts. */
export function pageview(props: {path: string; hub?: string; tab?: string; title: string}) {
    mirror('$pageview', props)
    const url = location.href
    send(() => posthog.capture('$pageview', {$current_url: url, ...props}))
}

/** The one call site for events. */
export function track<E extends AnalyticsEvent>(event: E, props: AnalyticsEvents[E]) {
    mirror(event, props)
    send(() => posthog.capture(event, props))
}

/** Whether this device is marked internal (for the site to show the state, never to change behavior). */
export function isInternal() {
    try { return localStorage.getItem(INTERNAL_KEY) === '1' } catch { return false }
}

/** The verification run reads every call from this array (set on `window` before the page loads); nobody else does. */
function mirror(event: string, props: unknown) {
    const w = window as unknown as {__ddAnalyticsCapture?: {event: string; props: unknown}[]}
    w.__ddAnalyticsCapture?.push({event, props})
}
