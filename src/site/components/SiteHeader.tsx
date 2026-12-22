import {ArrowSquareOutIcon} from '@phosphor-icons/react'
import type {AnchorHTMLAttributes, ComponentType, ReactNode, Ref} from 'react'
import {DrydockLogo} from '../../Components/Brand/DrydockLogo'
import {Button} from '../../Components/UI/Button/Button'
import {NavSideDrawer, NavSideDrawerItem} from '../../Components/UI/Navigation/NavSideDrawer'
import {TopNav, TopNavItem} from '../../Components/UI/Navigation/TopNav'
import {cn} from '../../lib/cn'
import {useMatches} from '../useMatches'

/**
 * A link to a page of the site: the router's `Link` in the app, a plain anchor where there is no router. Not a
 * NavLink: a NavLink drops the item's aria-current="page" wherever its own `to` doesn't match.
 */
export type SiteLink = ComponentType<{to: string; ref?: Ref<HTMLAnchorElement>} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>>

/**
 * A page of the site: a link in the header and in the drawer (siteNav.ts). `iso`: the Iso Nav column draws it, so a hub
 * page's bar leaves it out. `document`: a page the app doesn't have (the usage guides), so a plain link that loads it.
 */
export type SiteHeaderPage = {to: string; label: string; active: boolean; iso?: boolean; document?: boolean}

/**
 * A page outside the app (Storybook, GitHub): a tertiary pill Button in the header, a drawer link, a new tab.
 * `narrow`: it stays in a hub page's bar from 800 to `lg`, where only one fits beside the switchers (Storybook).
 */
export type SiteHeaderExternal = {href: string; label: string; narrow?: boolean; onOpen?: (from: 'header' | 'drawer') => void}

/** Tailwind's `md` (48rem), where the switchers move from the nav drawer into the header. */
export const HEADER_CONTROLS = '(min-width: 48rem)'

/** The header's height in each layout: the TopNav's own 96, or the Builder's 76. */
export const SITE_HEADER_HEIGHT = {hub: 96, builder: 76, guides: 76} as const

/**
 * Where each bar's links fit (Tej's picks "Every Page" and "Fix It", 2026-12-21: every header has the same links, and
 * no header's controls ever run into each other). Below its width a bar's links give way to the drawer, which always
 * has them all. Measured in every brand's faces at every width from 320 to 1920 (the header sweep of that round);
 * Tailwind needs each width as a literal class, so they are written out where they're used:
 *
 * - Builder and usage guides: the cube and the five pages from `xl` (1280; they need 1160, and the Builder's bar wears
 *   the visitor's own typefaces). Below it the drawer holds them and stands in for the cube; Storybook, GitHub and the
 *   theme stay from `md`. The pages used to show from `md`, and at 768 Playground ran under Storybook.
 * - Hub pages (home, Anchors, Components, privacy, 404): the Iso Nav column carries Home, Anchors, Components and
 *   Playground from `lg`, so the bar adds only Usage Guides, a pill before Storybook, from 1424 (it needs 1403).
 *   Between 1272 and 1424 the drawer comes back for it, and Storybook and GitHub stay (they need 1248); between `lg`
 *   and 1272 the column leaves room for the drawer and the switchers only, so Storybook and GitHub go in the drawer
 *   too (the theme button ran 19 px into the bar's right margin at 1024). Under `lg`: the drawer, and Storybook
 *   beside the switchers from 800 (it needs 778; at 768 the theme button ran 7 px into the margin).
 */
export function SiteHeader({layout, link: Link, pages, external, controls, drawerControls}: {
    layout: 'hub' | 'builder' | 'guides'
    link: SiteLink
    pages: SiteHeaderPage[]
    external: SiteHeaderExternal[]
    controls?: ReactNode
    drawerControls?: ReactNode
}) {
    const builder = layout !== 'hub'
    const showControls = useMatches(HEADER_CONTROLS)
    // A page of the app goes through the router; a page outside it (`document`) is loaded.
    const pageLink = ({to, document}: SiteHeaderPage) => (document ? <a href={to} /> : <Link to={to} />)
    return (
        // 328 is the side nav's own width (290) plus the gutter on each side; it follows the aside, not the spacing
        // scale, so it stays put when the brand changes. Below `xl` the Builder's page links' <nav> goes, not only the
        // links: an empty <nav> still took the TopNav's gap, 48 px the bar didn't have. A hub page's bar has no <nav>.
        <TopNav
            rule="neutral-subtle"
            className={builder ? "fixed inset-x-0 top-0 z-40 h-[76px] px-lg py-density-xs max-xl:[&>nav]:hidden md:px-10xl" : "fixed inset-x-0 top-0 z-40 px-lg lg:pl-[328px]"}
            brand={
                <>
                    {builder && (
                        <Link to="/" aria-label="Drydock home" className="hidden shrink-0 xl:flex">
                            <DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action transition-colors hover:text-primary-action-hover" />
                        </Link>
                    )}
                <div className={builder ? "xl:hidden" : "min-[1424px]:hidden"}>
                    <NavSideDrawer brand={<DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action" />} footer={drawerControls}>
                        {pages.map((page) => (
                            <NavSideDrawerItem key={page.to} active={page.active} render={pageLink(page)}>
                                {page.label}
                            </NavSideDrawerItem>
                        ))}
                        {external.map(({href, label, onOpen}) => (
                            <NavSideDrawerItem key={href} render={<a href={href} target="_blank" rel="noreferrer" onClick={onOpen && (() => onOpen('drawer'))} />}>{label}</NavSideDrawerItem>
                        ))}
                    </NavSideDrawer>
                </div>
                </>
            }
            actions={
                <div className="hidden items-center gap-md md:flex">
                    {/* `sm`, as every control in this row (SiteControls): one row, one height (Tej, 2026-11-01), a step down
                        so the header doesn't compete with the page (Tej, 2026-12-21). */}
                    {/* A hub page's pages that the Iso Nav column doesn't draw (Usage Guides) are pills here, like their
                        neighbours, arrow included, though they open on this site (Tej's picks, 2026-12-21). */}
                    {!builder &&
                        pages
                            .filter((page) => !page.iso)
                            .map((page) => (
                                <Button key={page.to} hierarchy="tertiary" size="sm" pill trailingIcon={ArrowSquareOutIcon} className="hidden min-[1424px]:inline-flex" render={pageLink(page)}>
                                    {page.label}
                                </Button>
                            ))}
                    {external.map(({href, label, narrow, onOpen}) => (
                        <Button
                            key={href}
                            hierarchy="tertiary"
                            size="sm"
                            pill
                            trailingIcon={ArrowSquareOutIcon}
                            className={cn(!builder && (narrow ? "max-[800px]:hidden lg:max-[1272px]:hidden" : "hidden min-[1272px]:inline-flex"))}
                            render={<a href={href} target="_blank" rel="noreferrer" onClick={onOpen && (() => onOpen('header'))} />}
                        >
                            {label}
                        </Button>
                    ))}
                    {showControls && controls}
                </div>
            }
        >
            {builder &&
                pages.map((page) => (
                    <TopNavItem key={page.to} active={page.active} render={pageLink(page)}>
                        {page.label}
                    </TopNavItem>
                ))}
        </TopNav>
    )
}
