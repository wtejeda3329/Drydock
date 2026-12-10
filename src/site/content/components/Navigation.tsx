import {useState, type CSSProperties, type ReactNode} from 'react'
import {Link} from 'react-router-dom'
import {AnchorIcon, BatteryFullIcon, CellSignalFullIcon, ChartLineUpIcon, DiamondsFourIcon, GearIcon, HouseIcon, MagnifyingGlassIcon, UserCircleIcon, WifiHighIcon} from '@phosphor-icons/react'
import {DrydockLogo} from '../../../Components/Brand/DrydockLogo'
import {Button} from '../../../Components/UI/Button/Button'
import {BottomNav, BottomNavItem} from '../../../Components/UI/Navigation/BottomNav'
import {NavSideDrawer, NavSideDrawerItem} from '../../../Components/UI/Navigation/NavSideDrawer'
import {SideNav, SideNavItem} from '../../../Components/UI/Navigation/SideNav'
import {TopNav, TopNavItem} from '../../../Components/UI/Navigation/TopNav'
import {ClassicTab, classicTabStyles} from '../../../Components/UI/Tabs/ClassicTab'
import {ClassicTabBar} from '../../../Components/UI/Tabs/ClassicTabBar'
import {TabPanel, Tabs} from '../../../Components/UI/Tabs/Tabs'
import {cn} from '../../../lib/cn'

const NAV_ITEMS = ['Nav Item 1', 'Selected Item', 'Nav Item 3', 'Nav Item 4', 'Nav Item 5']
const SIDE_ITEMS = [['Home', HouseIcon], ['Anchors', AnchorIcon], ['Components', DiamondsFourIcon], ['Settings', GearIcon]] as const
const BOTTOM_ITEMS = [['Home', HouseIcon], ['Chart', ChartLineUpIcon], ['Search', MagnifyingGlassIcon], ['Account', UserCircleIcon]] as const
const stop = (e: React.MouseEvent) => e.preventDefault()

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

/** In-copy link to another hub page. */
function PageLink({to, children}: {to: string; children: ReactNode}) {
    return <Link to={to} className="underline decoration-from-font underline-offset-4 transition-colors hover:text-primary-action">{children}</Link>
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
    const brand = <DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action" />
    const drawerItems = NAV_ITEMS.map((l) => (
        <NavSideDrawerItem key={l} href="#" active={active === l} onClick={(e) => { stop(e); setActive(l) }}>{l}</NavSideDrawerItem>
    ))

    return (
        <section className="flex w-full flex-col gap-density-22xl">
            <div className="mx-auto w-full max-w-[968px] header-2xl text-text-secondary">
                <p>There are three types of navigation bars in Drydock. Top nav, side nav, and bottom nav. Each of these have specific purposes detailed in their respective sections.</p>
            </div>

            <Tabs defaultValue="top" className="flex w-full flex-col gap-density-10xl">
                <ClassicTabBar size="2xl" align="start" listClassName="w-full" aria-label="Navigation bars">
                    <ClassicTab value="top" className="flex-1">Top Nav</ClassicTab>
                    <ClassicTab value="side" className="flex-1">Side Nav</ClassicTab>
                    <ClassicTab value="bottom" className="flex-1">Bottom Nav</ClassicTab>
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
                        <p>The nav items in the TopNav use the “<PageLink to="/components/tabs-toolbars">ClassicTab</PageLink>” component, but the selected state OMITS the bottom stroke of the selected state to distinguish it from any tabs that may be within a page’s content.</p>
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
                        <p>The nav items take advantage of the “<PageLink to="/components/tabs-toolbars">PillTab</PageLink>” component, with the exception of left aligning the icon/text instead of centering it. Collapsing never moves an icon: only the labels fold away.</p>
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
            </Tabs>
        </section>
    )
}
