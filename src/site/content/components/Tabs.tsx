import {ChartBarIcon, CursorClickIcon, FunnelIcon, GearIcon, HouseIcon, ListIcon, MagnifyingGlassIcon, UserIcon} from '@phosphor-icons/react'
import {Chip} from '../../../Components/UI/Chip/Chip'
import {FilterRow} from '../../../Components/UI/FilterRow/FilterRow'
import {ClassicTab} from '../../../Components/UI/Tabs/ClassicTab'
import {ClassicTabBar} from '../../../Components/UI/Tabs/ClassicTabBar'
import {SegmentedControl} from '../../../Components/UI/Tabs/SegmentedControl'
import {ToolTab} from '../../../Components/UI/Tabs/ToolTab'
import {ToolTabBar} from '../../../Components/UI/Tabs/ToolTabBar'
import {PageSection} from '../../components/PageSection'
import {DemoCard, Example, Principles} from '../shared'

const ITEMS = [['buttons', 'Buttons', CursorClickIcon], ['navigation', 'Navigation', HouseIcon], ['tabs', 'Tab Item', ListIcon]] as const

/** Components → Tabs & Toolbars. Copy from Figma (3341:3569); vertical tiles and the segmented control are the Storybook additions. */
export default function TabsContent() {
    return (
        <>
            <PageSection>
                <p>Drydock Design System features two different styles of tabs. The “Tab Bar” and the “Classic Tabs”. There are a few rules for their usage outlined in the “Layering Tabs” section below.</p>
            </PageSection>

            <PageSection title="Tab Bar">
                <p>If you are using only icons for the Tab Bar, tooltips need to be shown upon hover, otherwise the user is left guessing as to what the icons mean. This is obviously not possible on mobile, so labels should be used when possible.</p>
                <DemoCard scroll title="Text Label Tab Bar" caption="Every tab keeps its label.">
                    <ToolTabBar aria-label="Text label tab bar" labels="always" defaultValue="buttons">
                        {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                    </ToolTabBar>
                </DemoCard>
                <DemoCard scroll title="Label on the active tab" caption="The Figma default: the active tab unfolds its label, the rest collapse to icons with tooltips.">
                    <ToolTabBar aria-label="Active label tab bar" defaultValue="buttons">
                        {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                    </ToolTabBar>
                </DemoCard>
                <DemoCard scroll title="Icon Only Tab Bar AKA Toolbar" caption="Hover any tab for its name.">
                    <ToolTabBar aria-label="Toolbar" defaultValue="home" size="md">
                        {[['home', 'Home', HouseIcon], ['search', 'Search', MagnifyingGlassIcon], ['charts', 'Charts', ChartBarIcon], ['filters', 'Filters', FunnelIcon], ['account', 'Account', UserIcon], ['settings', 'Settings', GearIcon]].map(([v, l, Icon]) => (
                            <ToolTab key={v as string} value={v as string} icon={Icon as typeof HouseIcon} aria-label={l as string} />
                        ))}
                    </ToolTabBar>
                </DemoCard>
                <p>The Tab Bar items have 3 sizes; small, medium, and large.</p>
                <DemoCard scroll contentClassName="items-start gap-xl">
                    {(['sm', 'md', 'lg'] as const).map((size) => (
                        <Example key={size} label={{sm: 'Small', md: 'Medium', lg: 'Large'}[size]}>
                            <ToolTabBar aria-label={`${size} tab bar`} size={size} labels="always" defaultValue="buttons">
                                {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                            </ToolTabBar>
                        </Example>
                    ))}
                </DemoCard>
                <DemoCard title="Vertical tiles" caption="The same tab as a square tile, icon over label — for rails and palettes.">
                    <ToolTabBar aria-label="Vertical tiles" orientation="vertical" size="md" defaultValue="buttons">
                        {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                    </ToolTabBar>
                </DemoCard>
            </PageSection>

            <PageSection title="Classic Tabs">
                <p>The Classic Tabs component is a more familiar version of tabs, but the underline selected state still gives it a modern look and feel. This version can be more subtle than the Tab Bar and takes up less vertical real estate. The underline slides between tabs as the selection moves.</p>
                <DemoCard contentClassName="flex-col flex-nowrap items-stretch">
                    <ClassicTabBar aria-label="Classic tabs" defaultValue="one">
                        <ClassicTab value="one">Tab Item 1</ClassicTab>
                        <ClassicTab value="two">Tab Item 2</ClassicTab>
                        <ClassicTab value="three">Tab Item 3</ClassicTab>
                    </ClassicTabBar>
                </DemoCard>
                <DemoCard title="Segmented control" caption="Equal-width segments with a sliding pill — the value picker at the bottom of the hierarchy below.">
                    <SegmentedControl aria-label="Range" defaultValue="week" size="sm" elevated={false}>
                        <ToolTab value="day">Day</ToolTab>
                        <ToolTab value="week">Week</ToolTab>
                        <ToolTab value="month">Month</ToolTab>
                    </SegmentedControl>
                </DemoCard>
            </PageSection>

            <PageSection title="Layering Tabs">
                <p>In some cases, a user will need to switch specific contexts within an existing context switcher. These are the instructions for how to handle this.</p>
                <p>Firstly, designate which tab component is going to be your primary tab component. The other component will then be your secondary tab component.</p>
                <p>If a page only requires one set of tabs, always use whichever tab component you have designated as the primary. It doesn't matter which you designated, either works, what matters is to be consistent throughout your site or app so as to not confuse users.</p>
                <p>If a page requires more than two sets of tabs, it is likely that at this point, the context is narrow enough to use filter pills as the final control.</p>
                <DemoCard scroll title="Here is an example of using both tab components and a filter control" contentClassName="flex-col flex-nowrap items-stretch gap-density-lg">
                    <ToolTabBar aria-label="Primary tabs" labels="always" defaultValue="primary">
                        <ToolTab value="label-1" icon={CursorClickIcon}>Label</ToolTab>
                        <ToolTab value="primary" icon={HouseIcon}>Primary Tab</ToolTab>
                        <ToolTab value="label-2" icon={ListIcon}>Label</ToolTab>
                    </ToolTabBar>
                    <ClassicTabBar aria-label="Secondary tabs" align="start" defaultValue="secondary">
                        <ClassicTab value="tab">Tab Item</ClassicTab>
                        <ClassicTab value="secondary">Secondary Tab</ClassicTab>
                        <ClassicTab value="tab-2">Tab Item</ClassicTab>
                    </ClassicTabBar>
                    <FilterRow aria-label="Filters" size="sm" selection="single" defaultValue={['selected']} elevated={false}>
                        <Chip value="a">Filter Item</Chip>
                        <Chip value="selected">Selected Filter</Chip>
                        <Chip value="b">Filter Item</Chip>
                        <Chip value="c">Filter Item</Chip>
                    </FilterRow>
                </DemoCard>
                <h3 className="header-lg-semibold text-text-primary">Navigational Hierarchy:</h3>
                <Principles
                    items={[
                        {title: 'Navigation Bar (documented separately)', body: '— Top level. For switching entire pages and workflows.'},
                        {title: 'Primary Tab Component', body: '— Whether it’s the Tab Bar or Classic Tabs, the purpose of the primary tab component is to change major sections within a page. The content between tabs should be related but fundamentally distinct in one way or another.'},
                        {title: 'Secondary Tab Component', body: '— Whichever tab component was not selected as your primary, should become your secondary. This layer is meant to switch subsections within the greater context, continuing to narrow down the information.'},
                        {title: 'Segmented Control / Simple Filters', body: '— The purpose of this layer is to narrow down your view to a specific set of information within the subsection. If the use case calls for it, layers 1 and/or 2 can be skipped and these can be used for the described purpose.'},
                    ]}
                />
            </PageSection>
        </>
    )
}
