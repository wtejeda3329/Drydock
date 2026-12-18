import {useState, type CSSProperties, type ReactNode} from 'react'
import {Link} from 'react-router-dom'
import {AnchorIcon, BatteryFullIcon, CellSignalFullIcon, ChartLineUpIcon, DiamondsFourIcon, GearIcon, HouseIcon, MagnifyingGlassIcon, RocketLaunchIcon, UserCircleIcon, WifiHighIcon} from '@phosphor-icons/react'
import {DrydockLogo} from '../../../Components/Brand/DrydockLogo'
import {Button} from '../../../Components/UI/Button/Button'
import {BottomNav, BottomNavItem} from '../../../Components/UI/Navigation/BottomNav'
import {BreadcrumbItem, Breadcrumbs} from '../../../Components/UI/Navigation/Breadcrumbs'
import {NavSideDrawer, NavSideDrawerItem} from '../../../Components/UI/Navigation/NavSideDrawer'
import {Pagination} from '../../../Components/UI/Navigation/Pagination'
import {SectionNav, SectionNavGroup, SectionNavItem} from '../../../Components/UI/Navigation/SectionNav'
import {SideNav, SideNavItem} from '../../../Components/UI/Navigation/SideNav'
import {TopNav, TopNavItem} from '../../../Components/UI/Navigation/TopNav'
import {ClassicTab, classicTabStyles} from '../../../Components/UI/Tabs/ClassicTab'
import {ClassicTabBar} from '../../../Components/UI/Tabs/ClassicTabBar'
import {TabPanel, Tabs} from '../../../Components/UI/Tabs/Tabs'
import {TextLink} from '../../../Components/UI/TextLink/TextLink'
import {cn} from '../../../lib/cn'

const NAV_ITEMS = ['Nav Item 1', 'Selected Item', 'Nav Item 3', 'Nav Item 4', 'Nav Item 5']
const SIDE_ITEMS = [['Home', HouseIcon], ['Anchors', AnchorIcon], ['Components', DiamondsFourIcon], ['Settings', GearIcon]] as const
const BOTTOM_ITEMS = [['Home', HouseIcon], ['Chart', ChartLineUpIcon], ['Search', MagnifyingGlassIcon], ['Account', UserCircleIcon]] as const
const CHAPTERS = [
    {title: 'Getting Started', icon: RocketLaunchIcon, pages: ['Install the Package', 'Brands and Themes']},
    {title: 'Anchors', icon: AnchorIcon, pages: ['Colors', 'Typography', 'Spacing and Sizing']},
    {title: 'Components', icon: DiamondsFourIcon, pages: ['Buttons', 'Navigation', 'Tabs and Toolbars']},
] as const
const SECTIONS = ['Overview', 'When to Use', 'Recommendations', 'Accessibility'] as const
const stop = (e: React.MouseEvent) => e.preventDefault()
/** The breadcrumbs demo's hierarchy, top level first. */
const LEVELS = ['Home', 'Fleet', 'Routers', 'CJ-4F21A0'] as const
/** The pagination demo: 20 pages of invoices, five to a page. */
const INVOICE_PAGES = 20
const PER_PAGE = 5

/** A trail the reader can walk: a crumb takes them up to its level, the link under the title takes them a level down. */
function BreadcrumbsDemo() {
    const [depth, setDepth] = useState(LEVELS.length - 1)
    const next = LEVELS[depth + 1]
    return (
        <div className="flex w-full flex-col gap-density-xl rounded-md bg-surface-elevation-0 px-xl py-density-5xl md:px-5xl">
            <Breadcrumbs size="md">
                {LEVELS.slice(0, depth + 1).map((name, index) => (
                    <BreadcrumbItem
                        key={name}
                        href={index < depth ? '#' : undefined}
                        icon={index === 0 ? <HouseIcon size={18} weight="light" /> : undefined}
                        onClick={(e) => { stop(e); setDepth(index) }}
                    >
                        {name}
                    </BreadcrumbItem>
                ))}
            </Breadcrumbs>
            <div className="flex flex-col gap-density-sm">
                <h4 className="header-3xl-semibold text-text-primary">{LEVELS[depth]}</h4>
                {next && (
                    <p className="body-lg text-text-secondary">
                        <TextLink href="#" onClick={(e) => { stop(e); setDepth(depth + 1) }}>Open {next}</TextLink>
                    </p>
                )}
            </div>
        </div>
    )
}

/** A list in pages: the rows change as the reader pages, the row of pages and the compact form stay in step. */
function PaginationDemo() {
    const [page, setPage] = useState(1)
    const first = (page - 1) * PER_PAGE
    return (
        <div className="flex w-full flex-col gap-density-xl rounded-md bg-surface-elevation-0 px-xl py-density-5xl md:px-5xl">
            <ul aria-label={`Invoices, page ${page}`} className="flex flex-col">
                {Array.from({length: PER_PAGE}, (_, i) => first + i + 1).map((n) => (
                    <li key={n} className="flex justify-between gap-md border-b border-stroke-neutral-subtle py-density-sm body-md text-text-primary last:border-b-0">
                        <span>Invoice #{1000 + n}</span>
                        <span className="text-text-secondary tabular-nums">${(40 + ((n * 37) % 160)).toFixed(2)}</span>
                    </li>
                ))}
            </ul>
            <div className="flex flex-col items-center gap-density-md">
                {/* The full row needs about 400 wide; on a phone the compact form takes over, as the guide says. */}
                <Pagination count={INVOICE_PAGES} page={page} onPageChange={setPage} aria-label="Invoice pages" className="max-md:hidden" />
                <Pagination count={INVOICE_PAGES} page={page} onPageChange={setPage} compact aria-label="Invoice pages, compact" />
            </div>
        </div>
    )
}

/** The page between the two section navs: its sections' headings over placeholder lines, dimmed like the phones' apps. */
function PageSkeleton({current}: {current: string}) {
    return (
        <div aria-hidden className="hidden min-w-0 flex-1 flex-col gap-density-xl md:flex">
            <p className="header-3xl-semibold text-text-primary">{current}</p>
            {SECTIONS.map((section) => (
                <div key={section} className="flex flex-col gap-density-xs">
                    <p className="header-lg-semibold text-text-secondary">{section}</p>
                    <div className="flex flex-col gap-density-xs opacity-20">
                        <div className="h-[10px] w-full rounded-pill bg-text-primary" />
                        <div className="h-[10px] w-full rounded-pill bg-text-primary" />
                        <div className="h-[10px] w-1/2 rounded-pill bg-text-primary" />
                    </div>
                </div>
            ))}
        </div>
    )
}

/** Figma Frame 56541 (full width): corner-lg elevation-2 card — display title, body copy (900 max), then the demo 32 below. */
function SectionCard({title, children, demo}: {title: string; children: ReactNode; demo: ReactNode}) {
    return (
        <div className="flex w-full flex-col gap-density-3xl rounded-lg bg-surface-primary-elevation-2 px-xl py-density-5xl md:px-15xl">
            <div className="flex w-full max-w-[900px] flex-col gap-density-md body-xl text-text-secondary">
                <h3 className="display-7xl-semibold">{title}</h3>
                {children}
            </div>
            {demo}
        </div>
    )
}

/** Phone status bar (Figma: iOS 9:41 · island · signal/wifi/battery). */
function StatusBar() {
    return (
        <div className="flex h-[60px] w-full shrink-0 items-center justify-between px-lg text-text-primary">
            <span className="body-sm-semibold">9:41</span>
            <div aria-hidden className="h-[37px] w-[125px] rounded-pill bg-unchanging-black" />
            <div aria-hidden className="flex items-center gap-2xs">
                <CellSignalFullIcon size={16} weight="fill" />
                <WifiHighIcon size={16} weight="bold" />
                <BatteryFullIcon size={20} weight="fill" />
            </div>
        </div>
    )
}

/** Placeholder app content behind the navigation, dimmed to 20% as in the design. */
function AppSkeleton({className}: {className?: string}) {
    return (
        <div aria-hidden className={cn('flex w-full flex-col gap-md px-md py-density-xl opacity-20', className)}>
            <div className="flex gap-2xs">
                {[0, 1, 2, 3].map((i) => <div key={i} className="h-[20px] w-[64px] rounded-pill border border-stroke-neutral-primary" />)}
            </div>
            <div className="h-[140px] w-full rounded-md bg-surface-elevation-3" />
            <div className="grid grid-cols-2 gap-sm">
                {[0, 1, 2, 3].map((i) => <div key={i} className="h-[64px] rounded-md bg-surface-elevation-3" />)}
            </div>
        </div>
    )
}

/** A 393-wide phone, cropped to its top (412) or bottom (189) as the design crops it. */
function Phone({edge, children, className, style}: {edge: 'top' | 'bottom'; children: ReactNode; className?: string; style?: CSSProperties}) {
    return (
        <div
            className={cn(
                'relative flex w-[393px] max-w-full shrink-0 flex-col overflow-hidden bg-gradient-to-b from-surface-elevation-1 to-surface-elevation-0',
                edge === 'top' ? 'h-[412px] rounded-t-sm' : 'h-[189px] justify-end rounded-b-sm',
                className,
            )}
            style={style}
        >
            {children}
        </div>
    )
}

/** Components → Navigation. Figma 3341:3006 — intro, the three-way tab bar, then the cards per bar. Copy from the design, updated to the current components. */
export default function NavigationContent() {
    const [active, setActive] = useState('Selected Item')
    const [sideActive, setSideActive] = useState<string>('Anchors')
    const [bottomActive, setBottomActive] = useState<string>('Home')
    const [page, setPage] = useState<string>('Navigation')
    const [section, setSection] = useState<string>('Overview')
    const brand = <DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action" />
    const drawerItems = NAV_ITEMS.map((l) => (
        <NavSideDrawerItem key={l} href="#" active={active === l} onClick={(e) => { stop(e); setActive(l) }}>{l}</NavSideDrawerItem>
    ))

    return (
        <section className="flex w-full flex-col gap-density-22xl">
            <div className="mx-auto w-full max-w-[968px] header-2xl text-text-secondary">
                <p>There are three types of navigation bars in Drydock. Top nav, side nav, and bottom nav. Each of these have specific purposes detailed in their respective sections.</p>
                <p className="mt-density-md">A fourth, the section nav, lives inside a page instead of around it, guiding readers through the chapters and sections of longer content like a handbook or a set of docs.</p>
                <p className="mt-density-md">Two smaller pieces round it out: breadcrumbs, which show where a page sits, and pagination, which moves through the pages of a long list.</p>
            </div>

            <Tabs defaultValue="top" className="flex w-full flex-col gap-density-10xl">
                <ClassicTabBar size="2xl" align="start" listClassName="w-full" aria-label="Navigation types">
                    <ClassicTab value="top" className="flex-1">Top Nav</ClassicTab>
                    <ClassicTab value="side" className="flex-1">Side Nav</ClassicTab>
                    <ClassicTab value="bottom" className="flex-1">Bottom Nav</ClassicTab>
                    <ClassicTab value="section" className="flex-1">Section Nav</ClassicTab>
                    <ClassicTab value="breadcrumbs" className="flex-1">Breadcrumbs</ClassicTab>
                    <ClassicTab value="pagination" className="flex-1">Pagination</ClassicTab>
                </ClassicTabBar>

                <TabPanel value="top" className="flex w-full flex-col gap-density-5xl">
                    <SectionCard
                        title="Top Navigation Bar"
                        demo={
                            <div className="w-full overflow-x-auto scrollbar-none">
                                <TopNav className="min-w-[900px]" actions={<Button hierarchy="secondary" size="sm">Call to Action</Button>}>
                                    {NAV_ITEMS.map((l) => (
                                        <TopNavItem key={l} href="#" active={active === l} onClick={(e) => { stop(e); setActive(l) }}>{l}</TopNavItem>
                                    ))}
                                </TopNav>
                            </div>
                        }
                    >
                        <p>The top nav is a simple navigation element allowing users to select their desired location within an app or a site. If too many items become necessary for top level navigation, consider using the <strong className="header-2xl-bold">side navigation.</strong></p>
                        <p>The nav items in the TopNav use the “<TextLink render={<Link to="/components/tabs-toolbars" />}>ClassicTab</TextLink>” component, but the selected state OMITS the bottom stroke of the selected state to distinguish it from any tabs that may be within a page’s content.</p>
                    </SectionCard>

                    <SectionCard
                        title="Navigation Drawer for Mobile"
                        demo={
                            <div className="flex w-full flex-wrap items-start gap-3xl">
                                {/* Closed: the real drawer — tap the hamburger. */}
                                <Phone edge="top">
                                    <StatusBar />
                                    <div className="flex w-full items-center px-md py-density-sm">
                                        <NavSideDrawer brand={brand}>{drawerItems}</NavSideDrawer>
                                    </div>
                                    <AppSkeleton />
                                </Phone>
                                {/* Open: a static replica of the drawer panel over the dimmed app. */}
                                <Phone edge="top">
                                    <StatusBar />
                                    <AppSkeleton />
                                    <div aria-hidden className="absolute inset-0 bg-surface-scrim-medium" />
                                    <div aria-label="Navigation (open)" className="absolute inset-y-0 left-0 flex w-[300px] max-w-[85%] flex-col items-start gap-xs bg-surface-elevation-0 px-md pt-density-xl pb-density-sm text-text-primary paper-shadow-lg">
                                        <div className="flex h-[35px] items-center">{brand}</div>
                                        <div className="flex w-full flex-col">
                                            {NAV_ITEMS.map((l) => (
                                                <a key={l} href="#" onClick={stop} aria-current={active === l ? 'page' : undefined} data-active={active === l || undefined} className={cn(classicTabStyles({size: 'sm', ownUnderline: false}), 'w-full justify-start no-underline')}>{l}</a>
                                            ))}
                                        </div>
                                    </div>
                                </Phone>
                            </div>
                        }
                    >
                        <p>When an app or site is opened on mobile, there generally isn’t enough room to incorporate the entire component persistently like on larger screen sizes. For that reason, the nav bar is replaced by a hamburger menu which opens up a side drawer with the list of nav items. Tap the hamburger on the first phone to open the real drawer; the second shows it open.</p>
                    </SectionCard>
                </TabPanel>

                <TabPanel value="side" className="flex w-full flex-col gap-density-5xl">
                    <SectionCard
                        title="Side Navigation Bar"
                        demo={
                            <div className="flex w-full flex-wrap items-start gap-10xl">
                                <div className="flex flex-col items-center gap-density-xl">
                                    <p className="body-xl-semibold text-text-secondary">Side Nav Bar</p>
                                    <div className="flex flex-wrap items-start gap-density-5xl rounded-md bg-surface-primary-elevation-3 px-xl py-density-5xl md:px-5xl">
                                        {([['Expanded', true], ['Collapsed', false]] as const).map(([label, expanded]) => (
                                            <div key={label} className="flex flex-col items-center gap-density-xl">
                                                <p className="body-md-medium text-text-secondary">{label}</p>
                                                <div className="h-[800px] max-h-[70vh] overflow-hidden rounded-sm">
                                                    <SideNav defaultExpanded={expanded}>
                                                        {SIDE_ITEMS.map(([l, Icon]) => (
                                                            <SideNavItem key={l} icon={Icon} href="#" active={sideActive === l} onClick={(e) => { stop(e); setSideActive(l) }}>{l}</SideNavItem>
                                                        ))}
                                                    </SideNav>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex flex-col items-center gap-density-xl">
                                    <p className="header-2xl text-primary-contrast">Nav Item</p>
                                    <div className="flex flex-col gap-density-xl rounded-md bg-surface-primary-elevation-3 px-xl py-density-5xl md:px-5xl">
                                        {([['Default', {}], ['Hover', {'data-hover': ''}], ['Selected', {active: true}]] as const).map(([label, props]) => (
                                            <div key={label} className="flex flex-col items-center gap-density-xs">
                                                <p className="body-md-medium text-text-secondary">{label}</p>
                                                <SideNavItem icon={HouseIcon} href="#" onClick={stop} {...(props as object)}>Nav Item</SideNavItem>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        }
                    >
                        <p><strong className="header-2xl-bold">Note:</strong> This section does not detail the side navigation component used on this site — that is a one-off component created only for use on the Drydock Design System website. The component featured here is a more universal version.</p>
                        <p>The side nav component becomes necessary when there is complex navigation or a high quantity of primary navigation items available. The side nav should expand and collapse at user preference. When collapsed, the item labels should appear as a tooltip on hover.</p>
                        <p>The nav items take advantage of the “<TextLink render={<Link to="/components/tabs-toolbars" />}>PillTab</TextLink>” component, with the exception of left aligning the icon/text instead of centering it. Collapsing never moves an icon: only the labels fold away.</p>
                    </SectionCard>
                </TabPanel>

                <TabPanel value="bottom" className="flex w-full flex-col gap-density-5xl">
                    <SectionCard
                        title="Bottom Navigation Bar"
                        demo={
                            <Phone edge="bottom" style={{'--dd-safe-area-inset-bottom': '34px'} as CSSProperties}>
                                <AppSkeleton className="py-density-md" />
                                <BottomNav className="shrink-0">
                                    {BOTTOM_ITEMS.map(([l, Icon]) => (
                                        <BottomNavItem key={l} icon={Icon} href="#" active={bottomActive === l} onClick={(e) => { stop(e); setBottomActive(l) }}>{l}</BottomNavItem>
                                    ))}
                                </BottomNav>
                                <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[8px] flex justify-center">
                                    <div className="h-[5px] w-[134px] rounded-pill bg-text-primary" />
                                </div>
                            </Phone>
                        }
                    >
                        <p>The bottom nav is the mobile counterpart to the top nav — for native apps and for sites and web apps on a phone, where the primary destinations belong under the thumb. It features a maximum of 5 navigation items. If more are needed, the fifth item becomes a hamburger icon that opens the navigation drawer with the remaining items.</p>
                        <p>On a device the bar pads itself for the home-indicator safe area; the phone below simulates that inset.</p>
                    </SectionCard>
                </TabPanel>

                <TabPanel value="section" className="flex w-full flex-col gap-density-5xl">
                    <SectionCard
                        title="Section Navigation"
                        demo={
                            <div className="flex w-full flex-wrap items-start gap-5xl rounded-md bg-surface-elevation-0 px-xl py-density-5xl md:flex-nowrap md:px-5xl">
                                <SectionNav label="Docs Contents" className="w-[15rem] shrink-0">
                                    {CHAPTERS.map((chapter) => (
                                        <SectionNavGroup key={chapter.title} title={chapter.title} icon={chapter.icon}>
                                            {chapter.pages.map((name) => (
                                                <SectionNavItem key={name} href="#" active={page === name} onClick={(e) => { stop(e); setPage(name); setSection('Overview') }}>{name}</SectionNavItem>
                                            ))}
                                        </SectionNavGroup>
                                    ))}
                                </SectionNav>
                                <PageSkeleton current={page} />
                                <SectionNav variant="outline" className="w-[11rem] shrink-0">
                                    {SECTIONS.map((name) => (
                                        <SectionNavItem key={name} href="#" active={section === name} onClick={(e) => { stop(e); setSection(name) }}>{name}</SectionNavItem>
                                    ))}
                                </SectionNav>
                            </div>
                        }
                    >
                        <p>The section nav is the navigation inside a body of content, like a handbook, a help center, or a set of docs. It sits under the app’s own navigation, never in place of it: the top or side nav picks where you are in the app, and the section nav picks the chapter and page within it.</p>
                        <p>It comes in two variants built on the same base. <strong className="header-2xl-bold">Contents</strong> groups pages into chapters that open and close, with the chapter you’re reading open from the start. <strong className="header-2xl-bold">On This Page</strong> lists the sections of the current page and marks the one you’re reading as you scroll.</p>
                        <p>It may look like a column of vertical <TextLink render={<Link to="/components/tabs-toolbars" />}>tabs</TextLink>, but it works differently. Every item is a link to a real page or a place on the page, so it can be shared, bookmarked, or opened in a new tab, while tabs swap the content beside them without going anywhere. If the content has its own address, use a section nav. If it swaps in place, use tabs.</p>
                    </SectionCard>
                </TabPanel>

                <TabPanel value="breadcrumbs" className="flex w-full flex-col gap-density-5xl">
                    <SectionCard title="Breadcrumbs" demo={<BreadcrumbsDemo />}>
                        <p>Breadcrumbs show where a page sits in a hierarchy, from the top level down to the page you're on, with every level above it a link back up. They're for apps and sites that go three or more levels deep, where people often land straight on a page from a search or a shared link and need a way up.</p>
                        <p>They show the hierarchy, not the path someone took to get there, so a “Back to results” link is a different job. The last crumb is the current page and never a link. Try the trail below: a crumb takes you up to its level, and the link under the title takes you back down.</p>
                    </SectionCard>
                </TabPanel>

                <TabPanel value="pagination" className="flex w-full flex-col gap-density-5xl">
                    <SectionCard title="Pagination" demo={<PaginationDemo />}>
                        <p>Pagination splits a long list into pages and lets people jump between them, like invoices, search results, or an audit log. It always shows the first and last page and the pages around the current one, in seven slots that never change, so the row doesn't shift under the pointer as you page through.</p>
                        <p>On a phone, where seven slots don't fit, the compact form says “Page 4 of 20” between the arrows. For a feed people read top to bottom, skip pagination and load more as they scroll.</p>
                    </SectionCard>
                </TabPanel>
            </Tabs>
        </section>
    )
}
