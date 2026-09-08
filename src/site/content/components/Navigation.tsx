import {useState, type CSSProperties} from 'react'
import {AnchorIcon, ChartLineUpIcon, DiamondsFourIcon, GearIcon, HouseIcon, MagnifyingGlassIcon, UserCircleIcon} from '@phosphor-icons/react'
import {DrydockLogo} from '../../../Components/Brand/DrydockLogo'
import {Button} from '../../../Components/UI/Button/Button'
import {BottomNav, BottomNavItem} from '../../../Components/UI/Navigation/BottomNav'
import {NavSideDrawer, NavSideDrawerItem} from '../../../Components/UI/Navigation/NavSideDrawer'
import {SideNav, SideNavItem} from '../../../Components/UI/Navigation/SideNav'
import {TopNav, TopNavItem} from '../../../Components/UI/Navigation/TopNav'
import {ClassicTab} from '../../../Components/UI/Tabs/ClassicTab'
import {ClassicTabBar} from '../../../Components/UI/Tabs/ClassicTabBar'
import {TabPanel, Tabs} from '../../../Components/UI/Tabs/Tabs'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Token} from '../shared'

const LINKS = ['Home', 'Anchors', 'Components', 'Playground']
const stop = (e: React.MouseEvent) => e.preventDefault()

/** Components → Navigation. Copy from Figma (3341:3006); the Classic Tabs below switch between the three bars, as the design lays them out. */
export default function NavigationContent() {
    const [active, setActive] = useState('Anchors')
    const [expanded, setExpanded] = useState(true)
    return (
        <>
            <PageSection>
                <p>There are three types of navigation bars in Drydock. Top nav, side nav, and bottom nav. Each of these have specific purposes detailed in their respective sections.</p>
            </PageSection>

            <Tabs defaultValue="top">
                <div className="flex flex-col gap-density-xl">
                    <ClassicTabBar aria-label="Navigation bars">
                        <ClassicTab value="top">Top Nav</ClassicTab>
                        <ClassicTab value="side">Side Nav</ClassicTab>
                        <ClassicTab value="bottom">Bottom Nav</ClassicTab>
                    </ClassicTabBar>

                    <TabPanel value="top" className="flex flex-col gap-density-22xl">
                        <PageSection title="Top Navigation Bar">
                            <p>The top nav is a simple navigation element allowing users to select their desired location within an app or a site. If too many items become necessary for top level navigation, consider using the side navigation.</p>
                            <p>The nav items in the TopNav use the “ClassicTab” component, but the selected state omits the bottom stroke of the selected state to distinguish it from any tabs that may be within a page's content.</p>
                            <DemoCard contentClassName="flex-col items-stretch">
                                <div className="-mx-xl overflow-x-auto">
                                    <TopNav className="min-w-[900px]" actions={<Button hierarchy="secondary" size="sm">Call to Action</Button>}>
                                        {LINKS.map((l) => (
                                            <TopNavItem key={l} href="#" active={active === l} onClick={(e) => { stop(e); setActive(l) }}>{l}</TopNavItem>
                                        ))}
                                    </TopNav>
                                </div>
                            </DemoCard>
                        </PageSection>
                        <PageSection title="Navigation Drawer (for mobile)">
                            <p>When an app or site is opened on mobile, there generally isn't enough room to incorporate the entire component persistently like on larger screen sizes. For that reason, the nav bar is replaced by a hamburger menu which opens up a side drawer with the list of nav items.</p>
                            <DemoCard caption="Tap the hamburger — the drawer slides in from the left and closes when a link is picked.">
                                <NavSideDrawer brand={<DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action" />}>
                                    {LINKS.map((l) => (
                                        <NavSideDrawerItem key={l} href="#" active={active === l} onClick={(e) => { stop(e); setActive(l) }}>{l}</NavSideDrawerItem>
                                    ))}
                                </NavSideDrawer>
                            </DemoCard>
                        </PageSection>
                    </TabPanel>

                    <TabPanel value="side" className="flex flex-col gap-density-22xl">
                        <PageSection title="Side Navigation Bar">
                            <p><strong className="text-text-primary">Note:</strong> This section does not detail the side navigation component used on this site — that is a one-off component created only for use on the Drydock Design System website. The component featured here is a more universal version.</p>
                            <p>The side nav component becomes necessary when there is complex navigation or a high quantity of primary navigation items available. The side nav should expand and collapse at user preference. When collapsed, the item labels should appear as a tooltip on hover.</p>
                            <p>The nav items take advantage of the “ToolTab” component, with the exception of left aligning the icon/text instead of centering it. Collapsing never moves an icon: only the labels fold away.</p>
                            <DemoCard caption="Use the toggle at the bottom of the rail; hover a collapsed item for its tooltip." contentClassName="items-stretch">
                                <div className="flex h-[560px] w-full overflow-hidden rounded-lg bg-surface-primary-elevation-1">
                                    <SideNav expanded={expanded} onExpandedChange={setExpanded}>
                                        {[['Home', HouseIcon], ['Anchors', AnchorIcon], ['Components', DiamondsFourIcon], ['Settings', GearIcon]].map(([l, Icon]) => (
                                            <SideNavItem key={l as string} icon={Icon as typeof HouseIcon} href="#" active={active === l} onClick={(e) => { stop(e); setActive(l as string) }}>{l as string}</SideNavItem>
                                        ))}
                                    </SideNav>
                                    <div className="flex flex-1 items-center justify-center body-xl text-text-tertiary">page content</div>
                                </div>
                            </DemoCard>
                        </PageSection>
                    </TabPanel>

                    <TabPanel value="bottom" className="flex flex-col gap-density-22xl">
                        <PageSection title="Bottom Navigation Bar">
                            <p>The bottom nav is used on native mobile apps. It will feature a maximum of 5 navigation items. If more items are needed, the fifth item will become a hamburger icon and the rest of the items will open like the drawer example above.</p>
                            <p>On a phone the bar pads itself for the home-indicator safe area; the preview below simulates that inset with <Token>--dd-safe-area-inset-bottom</Token>.</p>
                            <DemoCard contentClassName="justify-center">
                                <div className="relative w-[393px] max-w-full overflow-hidden rounded-lg border border-stroke-subtle bg-surface-elevation-0" style={{height: 420, '--dd-safe-area-inset-bottom': '34px'} as CSSProperties}>
                                    <div className="p-md body-lg text-text-tertiary">Content scrolls behind the bar.</div>
                                    <BottomNav className="absolute inset-x-0 bottom-0">
                                        {[['Home', HouseIcon], ['Markets', ChartLineUpIcon], ['Search', MagnifyingGlassIcon], ['Account', UserCircleIcon]].map(([l, Icon]) => (
                                            <BottomNavItem key={l as string} icon={Icon as typeof HouseIcon} href="#" active={active === l} onClick={(e) => { stop(e); setActive(l as string) }}>{l as string}</BottomNavItem>
                                        ))}
                                    </BottomNav>
                                </div>
                            </DemoCard>
                        </PageSection>
                    </TabPanel>
                </div>
            </Tabs>
            <GraphicBlock />
        </>
    )
}
