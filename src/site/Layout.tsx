import {Link, Outlet, useLocation} from 'react-router-dom'
import {IsoColumnSvg} from '../Components/Brand/IsoColumnSvg'
import {useSitePrefs} from './components/sitePrefs'
import {SITE_HEADER_HEIGHT, SiteHeader} from './components/SiteHeader'
import {whenPageTitled} from './components/usePageTitle'
import {SiteBannerDock, SiteBannerProvider, useSiteBannerDock} from './components/SiteBanner'
import {PageErrorBoundary} from './components/PageErrorBoundary'
import {CustomBrandStyle} from './builder/CustomBrandStyle'
import {useBuilder} from './builder/store'
import {isSavedBrand, useSavedBrands, useSiteBrands} from './builder/siteBrands'
import {Component, lazy, Suspense, useEffect, type ReactNode} from 'react'
import {isChunkError, reloadOnce} from './chunkReload'
import {initAnalytics, pageview, setCommon, track} from './analytics'
import {ANCHOR_PAGES, COMPONENT_PAGES, type HubPage} from './pages/hubs'
import {GITHUB_URL, isPageActive, SITE_PAGES, STORYBOOK_URL} from './siteNav'
import {preloadControls, preloadPages, SiteControls, WIDE} from './pages/lazyPages'
import {useMatches} from './useMatches'
import './builder/fonts.css'
import './graphics/graphics.css'
// The home hero's motion, in the page's own stylesheet: as the home page's, it was a second file fetched after the
// page's code and held the first paint back (160 ms on a slow phone).
import './components/hero/hero.css'

/**
 * The Iso Nav's labels are drawn paths, 600 KB of them, and the column only shows from `lg` up: they load as their own
 * chunk, and only on a screen that wide, so a phone never downloads them (the audit, 2026-12-19).
 */
const IsoNavItems = lazy(() => import('../Components/DDWebsiteComponents/IsoNavItems.tsx').then((m) => ({default: m.IsoNavItems})))
/** If the Iso Nav's code doesn't arrive, the column stays empty (the header's drawer still navigates) and a missing
 *  chunk reloads the page once, as a page's does; it sits outside the page's boundary, whose banner needs <main>. */
class IsoNavBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
    state = {failed: false}
    static getDerivedStateFromError() { return {failed: true} }
    componentDidCatch(error: unknown) { if (isChunkError(error)) reloadOnce() }
    render() { return this.state.failed ? null : this.props.children }
}

/**
 * The site shell: the header (components/SiteHeader.tsx: the Drydock `TopNav`, with the site's pages, Storybook and
 * GitHub, and the brand / theme / density switchers; on a hub page the Iso Nav column carries the wordmark and the
 * pages it draws); the isometric column with the Iso Nav on desktop; a `NavSideDrawer` (hamburger in the header's
 * leading slot) wherever the bar has no room for every link, with the same switchers stacked in its footer.
 */
export default function Layout() {
    const [prefs, update] = useSitePrefs()
    const {pathname} = useLocation()
    // Analytics: start once; a page view per route (with the hub and tab); the common properties follow the switchers.
    useEffect(() => { initAnalytics({pageviews: 'manual', app: 'site'}) }, [])
    // The drawer's switchers now; the other pages' code once this one has settled, so the first click waits for nothing.
    useEffect(preloadControls, [])
    useEffect(() => {
        if ('requestIdleCallback' in window) {
            const id = window.requestIdleCallback(preloadPages, {timeout: 4000})
            return () => window.cancelIdleCallback(id)
        }
        const id = setTimeout(preloadPages, 2000)
        return () => clearTimeout(id)
    }, [])
    // A new page starts at its top: switching tabs from halfway down a long page otherwise drops the reader into the
    // middle of the next one (Tej 2026-09-14). Instant, not smooth — a tab switch should feel like a swap, not a ride.
    useEffect(() => { window.scrollTo({top: 0, left: 0, behavior: 'instant' as ScrollBehavior}) }, [pathname])
    // One page view per page actually shown, sent once that page has set its title (a lazy page sets it late). A path
    // that only redirects (`/anchors`, a hub's unknown tab) is no page: the page it lands on sends the view.
    useEffect(() => {
        const [, hub, tab] = pathname.split('/')
        const pages: HubPage[] | undefined = hub === 'anchors' ? ANCHOR_PAGES : hub === 'components' ? COMPONENT_PAGES : undefined
        const page = pages?.find((p) => p.value === tab)
        if (pages && !page) return undefined
        let off = () => {}
        const id = requestAnimationFrame(() => { off = whenPageTitled(pathname, (title) => pageview({path: pathname, hub: pages ? hub : undefined, tab: page?.value, title})) })
        return () => { cancelAnimationFrame(id); off() }
    }, [pathname])
    useEffect(() => { setCommon({brand: prefs.brand, theme: prefs.theme, density: prefs.density}) }, [prefs.brand, prefs.theme, prefs.density])
    // The Builder takes the whole width under the header (Figma: no iso column on those screens).
    const builder = pathname.startsWith('/playground')
    // On the Playground the user's own default density drives the page (no density switcher there).
    const [draft] = useBuilder()
    const siteBrands = useSiteBrands()
    const savedBrands = useSavedBrands()
    // A brand removed from this browser's switcher can't stay selected.
    useEffect(() => {
        const ok = prefs.brand === 'custom' ? draft.addedToSite : isSavedBrand(prefs.brand) ? savedBrands.some((b) => b.id === prefs.brand) : siteBrands.includes(prefs.brand)
        if (!ok) update({brand: siteBrands[0] ?? 'drydock'})
    }, [prefs.brand, siteBrands, savedBrands, draft.addedToSite, update])
    // A page's AlertBanner docks under the header (components/SiteBanner.tsx); <main> moves down by its height.
    const banner = useSiteBannerDock()
    const wide = useMatches(WIDE)
    const headerHeight = SITE_HEADER_HEIGHT[builder ? 'builder' : 'hub']

    return (
        <div
            data-brand={builder ? 'custom' : prefs.brand}
            data-theme={prefs.theme}
            data-density={builder ? draft.styles.density : prefs.density}
            className="min-h-screen bg-surface-primary-elevation-1 text-text-primary transition-colors duration-300"
        >
            <CustomBrandStyle />
            {/* The header (components/SiteHeader.tsx), the usage guide pages' too. 328 and 312 are the side nav's own
                width (290) plus the gutter on each side; they follow the aside, not the spacing scale, so they stay put
                when the brand changes. */}
            <SiteHeader
                layout={builder ? 'builder' : 'hub'}
                link={Link}
                pages={SITE_PAGES.map(({match, ...page}) => ({...page, active: isPageActive(match, pathname)}))}
                external={[
                    {href: STORYBOOK_URL, label: 'Storybook', narrow: true, onOpen: (from) => track('storybook_opened', {from})},
                    {href: GITHUB_URL, label: 'GitHub', onOpen: (from) => track('github_opened', {from})},
                ]}
                controls={<Suspense fallback={null}><SiteControls value={prefs} onChange={update} showBrand={!builder} showDensity={!builder} /></Suspense>}
                drawerControls={<Suspense fallback={null}><SiteControls layout="stack" source="drawer" value={prefs} onChange={update} className="mt-density-xl" /></Suspense>}
            />
            {/* The banner slot: directly under the header, edge to edge, in the header's own gutter (the TopNav's
                px-lg / lg:pl-[328px], or the Builder's), so the banner's text lines up with the page under it. */}
            <SiteBannerDock dock={banner} top={headerHeight} className={builder ? "px-lg md:px-10xl" : "px-lg lg:pl-[328px]"} />

            {/* ── isometric column + Iso Nav (desktop) ─────────────── */}
            <aside className={builder ? "hidden" : "pointer-events-none fixed top-0 bottom-0 left-0 z-50 hidden w-[400px] overflow-visible lg:block"}>
                <div className="relative h-full w-full">
                    {/* Shadow beneath the column */}
                    <svg
                        className="absolute left-[24px] w-[287px]"
                        style={{top: 'calc(95vh - 24px - 80px)', filter: 'blur(26px)'}}
                        viewBox="0 0 287 163"
                        fill="none"
                        aria-hidden
                    >
                        <path opacity="0.2" d="M287 27.8602L237.405 55.9828L49.4708 162.561L0 134.37L237.515 0L287 27.8602Z" fill="var(--dd-surface-elevation-0)" />
                    </svg>
                    <IsoColumnSvg className="absolute left-[24px] w-[268px]" style={{top: 24}} bottomOffsetVh={5} topBarHeight={24} />
                    <div className="pointer-events-auto absolute" style={{left: 24 + 44, width: 213, top: 234}}>
                        {wide && !builder && <IsoNavBoundary><Suspense fallback={null}><IsoNavItems /></Suspense></IsoNavBoundary>}
                    </div>
                </div>
            </aside>

            {/* --site-banner-height: for anything sticky under the header, so it can sit under the banner too. */}
            <SiteBannerProvider value={banner.context}>
                <main className={builder ? "min-h-screen overflow-x-clip" : "min-h-screen overflow-x-clip lg:pl-[312px]"} style={{paddingTop: headerHeight + banner.height, ['--site-banner-height' as string]: `${banner.height}px`}}>
                    {/* A page that fails to load (its code didn't arrive) leaves the shell up and shows the error banner. */}
                    <PageErrorBoundary resetKey={pathname}>
                        {/* The home page and the hubs are lazy (pages/lazyPages.ts). A click is a transition (React
                            Router's), so this boundary keeps the current page up until the next one's code is here;
                            and main.tsx waits for the opening page's code, so the empty fallback is all but never seen. */}
                        <Suspense fallback={null}>
                            <Outlet context={prefs} />
                        </Suspense>
                    </PageErrorBoundary>
                </main>
            </SiteBannerProvider>
        </div>
    )
}
