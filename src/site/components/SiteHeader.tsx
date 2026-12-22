import {ArrowSquareOutIcon} from '@phosphor-icons/react'
import type {AnchorHTMLAttributes, ComponentType, ReactNode, Ref} from 'react'
import {DrydockLogo} from '../../Components/Brand/DrydockLogo'
import {Button} from '../../Components/UI/Button/Button'
import {NavSideDrawer, NavSideDrawerItem} from '../../Components/UI/Navigation/NavSideDrawer'
import {TopNav, TopNavItem} from '../../Components/UI/Navigation/TopNav'
import {useMatches} from '../useMatches'

/**
 * A link to a page of the site: the router's `Link` in the app, a plain anchor where there is no router. Not a
 * NavLink: a NavLink drops the item's aria-current="page" wherever its own `to` doesn't match.
 */
export type SiteLink = ComponentType<{to: string; ref?: Ref<HTMLAnchorElement>} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>>

/** A page of the site: a link in the header (the Builder's layout) and in the drawer. */
export type SiteHeaderPage = {to: string; label: string; active: boolean}

/** A page outside the app (Storybook, GitHub): a tertiary pill Button in the header, a drawer link, a new tab. */
export type SiteHeaderExternal = {href: string; label: string; onOpen?: (from: 'header' | 'drawer') => void}

/** Tailwind's `md` (48rem), where the switchers move from the nav drawer into the header. */
export const HEADER_CONTROLS = '(min-width: 48rem)'

/** The header's height in each layout: the TopNav's own 96, or the Builder's 76. */
export const SITE_HEADER_HEIGHT = {hub: 96, builder: 76, guides: 76} as const

/**
 * The site's header: the Drydock `TopNav`, with a `NavSideDrawer` (hamburger) in its leading slot under `lg`.
 *
 * - `hub` (the home page and the hubs): no mark and no links in the bar, which the Iso Nav column carries; the
 *   switchers and Storybook at the end. 96 tall, its start past the column from `lg`.
 * - `builder` (the Playground): 76 tall, the cube mark home from `lg`, the pages as `TopNavItem`s from `md`, and the
 *   outside links and switchers at the end.
 * - `guides` (the usage guide pages): the Builder's, with a page and an outside link more. Its bar needs 1136 px, so
 *   below `xl` (1280) the drawer holds the pages and stands in for the mark, as the Builder's does below `lg`.
 *
 * The app renders it in `Layout`; the usage guide pages, which have no app, mount it on its own
 * (src/site/guides/header.tsx), so the two are the same header. `link` is how a page link is rendered, and the
 * switchers come in as `controls` (the bar) and `drawerControls` (the drawer's footer). The bar's only show from `md`
 * up, where the drawer has them below that: a phone doesn't render them, so the app doesn't load their code until it's
 * idle (pages/lazyPages.ts).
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
    const guides = layout === 'guides'
    const showControls = useMatches(HEADER_CONTROLS)
    return (
        // 328 is the side nav's own width (290) plus the gutter on each side; it follows the aside, not the spacing
        // scale, so it stays put when the brand changes.
        <TopNav
            rule="neutral-subtle"
            className={builder ? "fixed inset-x-0 top-0 z-40 h-[76px] px-lg py-density-xs md:px-10xl" : "fixed inset-x-0 top-0 z-40 px-lg lg:pl-[328px]"}
            brand={
                <>
                    {builder && (
                        <Link to="/" aria-label="Drydock home" className={guides ? "hidden shrink-0 xl:flex" : "hidden shrink-0 lg:flex"}>
                            <DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action transition-colors hover:text-primary-action-hover" />
                        </Link>
                    )}
                <div className={guides ? "xl:hidden" : "lg:hidden"}>
                    <NavSideDrawer brand={<DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action" />} footer={drawerControls}>
                        {pages.map(({to, label, active}) => (
                            <NavSideDrawerItem key={to} active={active} render={<Link to={to} />}>
                                {label}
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
                    {/* `md`, as every control in this row (SiteControls): one row, one height (Tej, 2026-11-01). */}
                    {external.map(({href, label, onOpen}) => (
                        <Button key={href} hierarchy="tertiary" size="md" pill trailingIcon={ArrowSquareOutIcon} render={<a href={href} target="_blank" rel="noreferrer" onClick={onOpen && (() => onOpen('header'))} />}>
                            {label}
                        </Button>
                    ))}
                    {showControls && controls}
                </div>
            }
        >
            {builder &&
                pages.map(({to, label, active}) => (
                    <TopNavItem key={to} active={active} render={<Link to={to} />} className={guides ? "hidden xl:inline-flex" : "hidden md:inline-flex"}>
                        {label}
                    </TopNavItem>
                ))}
        </TopNav>
    )
}
