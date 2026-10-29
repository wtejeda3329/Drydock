import {CaretDownIcon, ChatCircleIcon, CornersOutIcon, CursorClickIcon, GearIcon, GridFourIcon, HouseIcon, LinkIcon, LinkSimpleIcon, LockIcon, MinusIcon, NumberSquareOneIcon, NumberSquareThreeIcon, NumberSquareTwoIcon, PlusIcon, ShuffleIcon, TabsIcon, TextAlignCenterIcon, TextAlignLeftIcon, TextAlignRightIcon, TextBIcon, TextItalicIcon, TextUnderlineIcon, UserIcon} from '@phosphor-icons/react'
import {Chip} from '../../../Components/UI/Chip/Chip'
import {FilterRow} from '../../../Components/UI/FilterRow/FilterRow'
import {ClassicTab} from '../../../Components/UI/Tabs/ClassicTab'
import {ClassicTabBar} from '../../../Components/UI/Tabs/ClassicTabBar'
import {ToolTab} from '../../../Components/UI/Tabs/ToolTab'
import {SegmentedControl} from '../../../Components/UI/Tabs/SegmentedControl'
import {ToolTabBar} from '../../../Components/UI/Tabs/ToolTabBar'
import {Menu} from '../../../Components/UI/Selections/Menu'
import {MenuItem} from '../../../Components/UI/Selections/MenuItem'
import {Toolbar, ToolbarButton, ToolbarIconButton, ToolbarSeparator, ToolbarToggle, ToolbarToggleGroup} from '../../../Components/UI/Toolbar/Toolbar'
import {Labelled, SectionCard, Well} from '../shared'

// Figma numbers the sample tabs with the NumberSquare glyphs.
const ITEMS = [['buttons', 'Buttons', NumberSquareOneIcon], ['navigation', 'Navigation', NumberSquareTwoIcon], ['tabs', 'Tab Item', NumberSquareThreeIcon]] as const
const TOOLBAR = [['lock', 'Lock', LockIcon], ['settings', 'Settings', GearIcon], ['tabs', 'Tabs', TabsIcon], ['link', 'Link', LinkIcon], ['account', 'Account', UserIcon], ['shuffle', 'Shuffle', ShuffleIcon]] as const

const LAYERS = [
    ['Layer 0:', 'Navigation Bar (documented separately)', 'Top level. For switching entire pages and workflows.'],
    ['Layer 1:', 'Primary Tab Component', 'Whether it’s the Tab Bar or Classic Tabs, the purpose of the primary tab component is to change major sections within a page. The content between tabs should be related but fundamentally distinct in one way or another.'],
    ['Layer 2:', 'Secondary Tab Component', 'Whichever tab component was not selected as your primary, should become your secondary. This layer is meant to switch subsections within the greater context, continuing to narrow down the information.'],
    ['Layer 3:', 'Segmented Control / Simple Filters', 'The purpose of this layer is to narrow down your view to a specific set of information within the subsection. If the use case calls for it, layers 1 and/or 2 can be skipped and these can be used for the described purpose.'],
]

/** Components → Tabs & Toolbars. Figma 3341:3569 (section 3341:3939); copy updated where the components moved on; the Segmented Control card documents the component the design's Layer 3 names. */
export default function TabsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="header-lg text-text-secondary">
                <p>Drydock Design System features two different styles of tabs. The “Tab Bar” and the “Classic Tabs”. There are a few rules for their usage outlined in the “Layering Tabs” section below.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Tab Bar"
                    elevation={2}
                    intro={
                        <div className="flex flex-col gap-density-md body-3xl">
                            <p>The Tab Bar component is flexible in the fact that it can be text only, icon only, or icon and text. If using labels, the tab items can be extended to fill the width as well. It is a solid choice for when there are many tab items needed (e.g. the components section of this site).</p>
                        <p>If you are using only icons for the Tab Bar, tooltips need to be shown upon hover, otherwise the user is left guessing as to what the icons mean. This is obviously not possible on mobile, so labels should be used when possible.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Text Label Tab Bar">
                            <ToolTabBar aria-label="Text label tab bar" labels="always" defaultValue="three">
                                <ToolTab value="one">Tab Item 1</ToolTab>
                                <ToolTab value="two">Tab Item 2</ToolTab>
                                <ToolTab value="three">Tab Item 3</ToolTab>
                            </ToolTabBar>
                        </Labelled>
                        <Labelled label="Text Label Tab Bar, extended to fill the width">
                            {/* `stretch` makes every tab `flex-1 min-w-0`, so on a phone the bar squeezed them narrower than
                                their own labels and the text ran across its neighbours. `min-w-max` floors the bar at its
                                natural width: it still fills the width wherever there is room, and scrolls once there isn't. */}
                            <ToolTabBar aria-label="Stretched tab bar" labels="always" stretch defaultValue="three" className="min-w-max">
                                <ToolTab value="one">Tab Item 1</ToolTab>
                                <ToolTab value="two">Tab Item 2</ToolTab>
                                <ToolTab value="three">Tab Item 3</ToolTab>
                            </ToolTabBar>
                        </Labelled>
                    </Well>
                    <Well>
                        <Labelled label="Icon Only Tab Bar — still tabs: one stays selected (for actions, see Toolbar)">
                            <ToolTabBar aria-label="Toolbar" defaultValue="tabs">
                                {TOOLBAR.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon} aria-label={l} />)}
                            </ToolTabBar>
                        </Labelled>
                    </Well>
                    {/* Storybook addition: the bar's default behavior, which this site's own tab rows use. */}
                    <Well>
                        <Labelled label="Label on the active tab (the default)">
                            {/* The bar is a flex item inside the demo's scroller, so it shrank below its own tabs — which are
                                `shrink-0` — and they spilled out of the pill. `shrink-0` keeps the tray around its tabs and
                                hands the overflow to the scroller. */}
                            <ToolTabBar aria-label="Active label tab bar" defaultValue="buttons" className="shrink-0">
                                {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                            </ToolTabBar>
                        </Labelled>
                    </Well>

                    <p className="body-3xl text-text-secondary">The Tab Bar items have 4 sizes; xsmall, small, medium, and large.</p>
                    <Well>
                        <Labelled label="XSmall">
                            <ToolTabBar aria-label="XSmall tab bar" size="xs" labels="always" defaultValue="buttons">
                                {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                            </ToolTabBar>
                        </Labelled>
                        <Labelled label="Small (no padding)">
                            <ToolTabBar aria-label="Small tab bar" size="sm" labels="always" defaultValue="buttons" className="p-0">
                                {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                            </ToolTabBar>
                        </Labelled>
                        <Labelled label="Medium">
                            <ToolTabBar aria-label="Medium tab bar" size="md" labels="always" defaultValue="navigation">
                                {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                            </ToolTabBar>
                        </Labelled>
                        <Labelled label="Large">
                            <ToolTabBar aria-label="Large tab bar" size="lg" labels="always" defaultValue="tabs">
                                {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                            </ToolTabBar>
                        </Labelled>
                    </Well>
                    {/* Storybook addition: the vertical tile variant (ToolTab/Vertical) added after this screen was designed. */}
                    <Well>
                        <Labelled label="Vertical tiles — the same tab as a square tile, icon over label, for rails and palettes">
                            <ToolTabBar aria-label="Vertical tiles" orientation="vertical" size="md" defaultValue="buttons">
                                {ITEMS.map(([v, l, Icon]) => <ToolTab key={v} value={v} icon={Icon}>{l}</ToolTab>)}
                            </ToolTabBar>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Classic Tabs"
                    elevation={3}
                    intro={
                        <div className="flex flex-col gap-density-md body-3xl">
                            <p>The Classic Tabs component is a more familiar version of tabs, but the sliding underline that marks the selected tab still gives it a modern look and feel. This version can be more subtle than the Tab Bar and takes up less vertical real estate. Classic Tabs come in four sizes — small, medium, large and display — and the underline slides between tabs as the selection moves.</p>
                            <p>Display is the exception in the set. It is not simply a bigger Large: the label leaves Brand Label Text for the display typeface, and the selected underline becomes the brand gradient rather than a flat primary action. That makes it loud enough to carry a page's own title row, where the tabs are the heading rather than navigation inside a panel.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled align="start" label="Large — the workhorse, for switching content inside a panel">
                            <ClassicTabBar aria-label="Classic tabs" size="lg" align="start" listClassName="w-full" defaultValue="two">
                                <ClassicTab value="one" className="flex-1">Tab Item 1</ClassicTab>
                                <ClassicTab value="two" className="flex-1">Tab Item 2</ClassicTab>
                                <ClassicTab value="three" className="flex-1">Tab Item 3</ClassicTab>
                            </ClassicTabBar>
                        </Labelled>
                        <Labelled align="start" label="Display — the display typeface, and a brand-gradient underline that slides with the selection">
                            <ClassicTabBar aria-label="Display tabs" size="display" align="start" listClassName="w-full" defaultValue="overview">
                                <ClassicTab value="overview" className="flex-1">Overview</ClassicTab>
                                <ClassicTab value="tokens" className="flex-1">Tokens</ClassicTab>
                                <ClassicTab value="components" className="flex-1">Components</ClassicTab>
                            </ClassicTabBar>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Segmented Control"
                    elevation={4}
                    intro={
                        <div className="flex flex-col gap-density-md body-3xl">
                            <p>The Segmented Control is a full-width pill whose segments share the width equally, with the selected pill sliding between them. It is the value picker at the bottom of the hierarchy below — Layer 3 — for narrowing a view to one of a few options (a time range, a unit, a sort order) rather than switching content.</p>
                            <p>Three sizes match the Tab Bar sizes. Small has no inner padding, so the selected pill fills the control; Medium and Large inset the segments. It floats over content with the mist shadow by default, and sits flat on a plain surface with the shadow turned off. Because it is a value picker, the arrow keys switch the value immediately.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Small">
                            <SegmentedControl aria-label="Range, small" size="sm" defaultValue="week" elevated={false} className="max-w-[420px]">
                                <ToolTab value="day">Day</ToolTab>
                                <ToolTab value="week">Week</ToolTab>
                                <ToolTab value="month">Month</ToolTab>
                            </SegmentedControl>
                        </Labelled>
                        <Labelled label="Medium">
                            <SegmentedControl aria-label="Range, medium" size="md" defaultValue="week" elevated={false} className="max-w-[520px]">
                                <ToolTab value="day">Day</ToolTab>
                                <ToolTab value="week">Week</ToolTab>
                                <ToolTab value="month">Month</ToolTab>
                            </SegmentedControl>
                        </Labelled>
                        <Labelled label="Large">
                            <SegmentedControl aria-label="Range, large" size="lg" defaultValue="week" elevated={false} className="max-w-[640px]">
                                <ToolTab value="day">Day</ToolTab>
                                <ToolTab value="week">Week</ToolTab>
                                <ToolTab value="month">Month</ToolTab>
                            </SegmentedControl>
                        </Labelled>
                    </Well>
                    <Well>
                        <Labelled label="Elevated — over content, with the mist shadow (the default)">
                            <SegmentedControl aria-label="Sort, elevated" size="md" defaultValue="newest" className="max-w-[520px]">
                                <ToolTab value="newest">Newest</ToolTab>
                                <ToolTab value="oldest">Oldest</ToolTab>
                                <ToolTab value="az">A → Z</ToolTab>
                            </SegmentedControl>
                        </Labelled>
                        <Labelled label="Flat — on a plain surface">
                            <SegmentedControl aria-label="Sort, flat" size="md" defaultValue="newest" elevated={false} className="max-w-[520px]">
                                <ToolTab value="newest">Newest</ToolTab>
                                <ToolTab value="oldest">Oldest</ToolTab>
                                <ToolTab value="az">A → Z</ToolTab>
                            </SegmentedControl>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Toolbar"
                    elevation={4}
                    intro={
                        <div className="flex flex-col gap-density-md body-3xl">
                            <p>The Toolbar is a floating tray of tools: zoom in and out beside a map, bold, italic and alignment over an editor, the tools of a canvas. Where the Tab Bar switches between views, exactly one at a time, a toolbar’s tools act on something. An action happens once, a toggle like Bold stays on until it’s pressed again, and a tool with options opens a menu and stays lit while it’s open. Several tools can be on at once. It shares the Tab Bar’s tray, so the two sit together naturally, horizontal or vertical.</p>
                            <p>The whole toolbar is one stop for the Tab key, and the arrow keys move along it. A disabled button stays reachable so a keyboard user still finds it. Where a product’s chrome is neutral rather than tinted, the generic toolbar swaps the brand tint for a neutral tray and ink.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Horizontal — an editor’s tools: a menu, toggles that stay on, one-of-three alignment, actions">
                            <Toolbar aria-label="Text formatting example">
                                <Menu trigger={<ToolbarButton trailingIcon={CaretDownIcon}>Text Style</ToolbarButton>}>
                                    <MenuItem>Body</MenuItem>
                                    <MenuItem>Heading 1</MenuItem>
                                    <MenuItem>Heading 2</MenuItem>
                                </Menu>
                                <ToolbarSeparator />
                                <ToolbarToggleGroup aria-label="Style" defaultValue={['bold']}>
                                    <ToolbarToggle value="bold" icon={TextBIcon} aria-label="Bold" />
                                    <ToolbarToggle value="italic" icon={TextItalicIcon} aria-label="Italic" />
                                    <ToolbarToggle value="underline" icon={TextUnderlineIcon} aria-label="Underline" />
                                </ToolbarToggleGroup>
                                <ToolbarSeparator />
                                <ToolbarToggleGroup aria-label="Alignment" selection="single" defaultValue={['left']}>
                                    <ToolbarToggle value="left" icon={TextAlignLeftIcon} aria-label="Align Left" />
                                    <ToolbarToggle value="center" icon={TextAlignCenterIcon} aria-label="Align Center" />
                                    <ToolbarToggle value="right" icon={TextAlignRightIcon} aria-label="Align Right" />
                                </ToolbarToggleGroup>
                                <ToolbarSeparator />
                                <ToolbarIconButton icon={LinkSimpleIcon} aria-label="Add a Link" />
                                <ToolbarButton leadingIcon={ChatCircleIcon}>Comment</ToolbarButton>
                            </Toolbar>
                        </Labelled>
                    </Well>
                    <Well>
                        <Labelled label="Vertical — a map’s controls with a toggle on, themed and generic">
                            <div className="flex items-start gap-xl">
                                {[false, true].map((generic) => (
                                    <Toolbar key={String(generic)} aria-label={generic ? 'Map zoom example, generic' : 'Map zoom example, themed'} orientation="vertical" generic={generic}>
                                        <ToolbarIconButton icon={PlusIcon} aria-label="Zoom In" />
                                        <ToolbarIconButton icon={MinusIcon} aria-label="Zoom Out" />
                                        <ToolbarSeparator />
                                        <ToolbarIconButton icon={CornersOutIcon} aria-label="Show Everything" />
                                        <ToolbarToggle icon={GridFourIcon} aria-label="Show the Grid" defaultPressed />
                                    </Toolbar>
                                ))}
                            </div>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Layering Tabs"
                    elevation={5}
                    gap="5xl"
                    intro={
                        <p className="body-3xl">In some cases, a user will need to switch specific contexts within an existing context switcher. These are the instructions for how to handle this.</p>
                    }
                >
                    <div className="flex flex-col gap-density-lg" style={{marginTop: 'calc(var(--dd-density-lg) - var(--dd-density-5xl))'}}>
                        <ol className="flex list-decimal flex-col gap-density-xs pl-2xl header-md text-text-secondary">
                            <li>Firstly, designate which tab component is going to be your primary tab component. The other component will then be your secondary tab component.</li>
                            <li>If a page only requires one set of tabs, always use whichever tab component you have designated as the primary. It doesn’t matter which you designated, either works, what matters is to be consistent throughout your site or app so as to not confuse users.</li>
                            {/* Figma leaves this item unfinished ("If a page requires two sets "); the rest of the sentence is ours. */}
                            <li>If a page requires two sets of tabs, the primary switches the major sections and the secondary switches subsections within the section that is showing.</li>
                            <li>If a page requires more than two sets of tabs, it is likely that at this point, the context is narrow enough to use filter pills as the final control.</li>
                        </ol>
                    </div>

                    <div className="flex flex-col gap-density-lg">
                        <p className="header-lg text-text-secondary">Here is an example of using both tab components and a filter control</p>
                        <Well className="gap-density-xl">
                            <div className="w-full overflow-x-auto scrollbar-none">
                                <ToolTabBar aria-label="Primary tabs" labels="always" defaultValue="primary">
                                    <ToolTab value="label-1" icon={CursorClickIcon}>Label</ToolTab>
                                    <ToolTab value="primary" icon={HouseIcon}>Primary Tab</ToolTab>
                                    <ToolTab value="label-2" icon={TabsIcon}>Label</ToolTab>
                                </ToolTabBar>
                            </div>
                            <div className="w-full overflow-x-auto scrollbar-none">
                                <ClassicTabBar aria-label="Secondary tabs" size="lg" align="start" listClassName="w-full" defaultValue="secondary">
                                    <ClassicTab value="tab" className="flex-1">Tab Item</ClassicTab>
                                    <ClassicTab value="tab-2" className="flex-1">Tab Item</ClassicTab>
                                    <ClassicTab value="secondary" className="flex-1">Secondary Tab</ClassicTab>
                                </ClassicTabBar>
                            </div>
                            <div className="w-full overflow-x-auto scrollbar-none">
                                <FilterRow aria-label="Filters" size="sm" selection="single" defaultValue={['selected']} elevated={false}>
                                    <Chip value="a">Filter Item</Chip>
                                    <Chip value="selected">Selected Filter</Chip>
                                    <Chip value="b">Filter Item</Chip>
                                    <Chip value="c">Filter Item</Chip>
                                </FilterRow>
                            </div>
                        </Well>
                    </div>

                    <div className="flex flex-col gap-density-lg">
                        <p className="header-lg text-text-secondary">Navigational Hierarchy:</p>
                        {LAYERS.map(([layer, title, body]) => (
                            <div key={layer} className="flex gap-lg header-md text-text-secondary">
                                <p className="w-[80px] shrink-0">{layer}</p>
                                <p className="min-w-0 flex-1">
                                    <span className="text-text-primary">{title}</span>
                                    <br />
                                    {body}
                                </p>
                            </div>
                        ))}
                    </div>
                </SectionCard>
            </div>
        </section>
    )
}
