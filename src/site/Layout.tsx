import {Link, NavLink, Outlet, useLocation} from 'react-router-dom'
import {AnchorIcon, ArrowSquareOutIcon, DiamondsFourIcon, HouseIcon, SlidersHorizontalIcon} from '@phosphor-icons/react'
import {Button} from '../Components/UI/Button/Button'
import {DrydockLogo} from '../Components/Brand/DrydockLogo'
import {IsoColumnSvg} from '../Components/Brand/IsoColumnSvg'
import {NavSideDrawer, NavSideDrawerItem} from '../Components/UI/Navigation/NavSideDrawer'
import {TopNav, TopNavItem} from '../Components/UI/Navigation/TopNav'
import {useSitePrefs} from './components/sitePrefs'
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
import {HEADER_CONTROLS, preloadControls, preloadPages, SiteControls, WIDE} from './pages/lazyPages'
import {useMatches} from './useMatches'
import './builder/fonts.css'
import './graphics/graphics.css'

// Hubs link straight to their first tab: `/anchors` and `/components` only redirect there. `match` is what lights the link
// (a plain Link, not a NavLink: a NavLink drops the item's aria-current="page" wherever its own `to` doesn't match).
const NAV_ITEMS = [
    {to: '/', match: '/', label: 'Home', icon: HouseIcon},
    {to: `/anchors/${ANCHOR_PAGES[0]!.value}`, match: '/anchors', label: 'Anchors', icon: AnchorIcon},
    {to: `/components/${COMPONENT_PAGES[0]!.value}`, match: '/components', label: 'Components', icon: DiamondsFourIcon},
    {to: '/playground', match: '/playground', label: 'Playground', icon: SlidersHorizontalIcon},
]

/** The component reference, built into the site under /storybook/ (scripts/build-site.mjs). */
const STORYBOOK_URL = '/storybook/'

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

/** Header height = the TopNav component (96). */
const HEADER_HEIGHT = 96

/**
 * The site shell: the Drydock `TopNav` as the header (no wordmark, no links
 * — the Iso Nav column carries both) holding the brand / theme / density
 * switchers; the isometric column with the Iso Nav on desktop; a
 * `NavSideDrawer` (hamburger in the header's leading slot) on smaller
 * screens, with the same switchers stacked in its footer.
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
    const isActive = (match: string) => (match === '/' ? pathname === '/' : pathname.startsWith(match))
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
    // The header's switchers only show from `md` up (the drawer has them below that): a phone doesn't render them, so
    // it doesn't load their code until it's idle (pages/lazyPages.ts).
    const headerControls = useMatches(HEADER_CONTROLS)
    const headerHeight = builder ? 76 : HEADER_HEIGHT

    return (
        <div
            data-brand={builder ? 'custom' : prefs.brand}
            data-theme={prefs.theme}
            data-density={builder ? draft.styles.density : prefs.density}
            className="min-h-screen bg-surface-primary-elevation-1 text-text-primary transition-colors duration-300"
        >
            <CustomBrandStyle />
            {/* 328 and 312 are the side nav's own width (290) plus the gutter on each side; they follow the aside, not
                the spacing scale, so they stay put when the brand changes. */}
            <TopNav
                rule="neutral-subtle"
                className={builder ? "fixed inset-x-0 top-0 z-40 h-[76px] px-lg py-density-xs md:px-10xl" : "fixed inset-x-0 top-0 z-40 px-lg lg:pl-[328px]"}
                brand={
                    <>
                        {builder && (
                            <NavLink to="/" aria-label="Drydock home" className="hidden shrink-0 lg:flex">
                                <DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action transition-colors hover:text-primary-action-hover" />
                            </NavLink>
                        )}
                    <div className="lg:hidden">
                        <NavSideDrawer
                            brand={<DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action" />}
                            footer={<Suspense fallback={null}><SiteControls layout="stack" source="drawer" value={prefs} onChange={update} className="mt-density-xl" /></Suspense>}
                        >
                            {NAV_ITEMS.map(({to, match, label}) => (
                                <NavSideDrawerItem key={to} active={isActive(match)} render={<Link to={to} />}>
                                    {label}
                                </NavSideDrawerItem>
                            ))}
                            <NavSideDrawerItem render={<a href={STORYBOOK_URL} target="_blank" rel="noreferrer" onClick={() => track('storybook_opened', {from: 'drawer'})} />}>Storybook</NavSideDrawerItem>
                        </NavSideDrawer>
                    </div>
                    </>
                }
                actions={
                    <div className="hidden items-center gap-md md:flex">
                        {/* `md`, as every control in this row (SiteControls): one row, one height (Tej, 2026-11-01). */}
                        <Button hierarchy="tertiary" size="md" pill trailingIcon={ArrowSquareOutIcon} render={<a href={STORYBOOK_URL} target="_blank" rel="noreferrer" onClick={() => track('storybook_opened', {from: 'header'})} />}>
                            Storybook
                        </Button>
                        {headerControls && <Suspense fallback={null}><SiteControls value={prefs} onChange={update} showBrand={!builder} showDensity={!builder} /></Suspense>}
                    </div>
                }
            >
                {builder &&
                    NAV_ITEMS.map(({to, match, label}) => (
                        <TopNavItem key={to} active={isActive(match)} render={<Link to={to} />} className="hidden md:inline-flex">
                            {label}
                        </TopNavItem>
                    ))}
            </TopNav>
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
