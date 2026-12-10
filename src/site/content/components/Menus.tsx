import {useId, useState} from 'react'
import {RadioGroup} from '@base-ui/react/radio-group'
import {CampfireIcon, CaretDownIcon, ChartScatterIcon, CheckerboardIcon, CoatHangerIcon, DotsThreeVerticalIcon, GlobeIcon, SelectionAllIcon, TrashIcon} from '@phosphor-icons/react'
import {Button} from '../../../Components/UI/Button/Button'
import {IconButton} from '../../../Components/UI/IconButton/IconButton'
import {Dropdown} from '../../../Components/UI/Selections/Dropdown'
import {Menu, MenuSurface} from '../../../Components/UI/Selections/Menu'
import {MenuItem, MenuItemGroup} from '../../../Components/UI/Selections/MenuItem'
import {Checkbox, Radio} from '../../../Components/UI/Selections/Checkbox'
import {Toggle, ToggleBase} from '../../../Components/UI/Selections/Toggle'
import {Labelled, SectionCard, Well} from '../shared'

const PALETTES = ['Abyssal gray', 'Phthalo green', 'Coastal aqua', 'Arctic cyan', 'Bioluminescent blue', 'Trench navy', 'Fathom purple', 'Anemone pink'].map((label) => ({value: label.toLowerCase().replace(/ /g, '-'), label}))
const SIZES = [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large'], ['display', 'Display']] as const
// A dropdown's sizes are the control scale (its trigger's height); its menu rows keep their own.
const DROPDOWN_SIZES = [['sm', 'SM · 40'], ['md', 'MD · 48'], ['lg', 'LG · 56'], ['xl', 'XL · 64'], ['display', 'Display · 72']] as const

/** The Figma menu example's rows: an icon before each label (MenuItem takes it in its children), the last one `destructive`. */
function OverflowItems({onPick}: {onPick: (label: string) => void}) {
    const rows = [['Menu Item 1', CheckerboardIcon], ['Menu Item 2', CoatHangerIcon], ['Menu Item 3', ChartScatterIcon], ['Menu Item 4', CampfireIcon], ['Select all', SelectionAllIcon]] as const
    return (
        <>
            {rows.map(([label, Icon]) => (
                <MenuItem key={label} label={label} onSelect={() => onPick(label)}><span className="flex items-center gap-xs"><Icon size={20} />{label}</span></MenuItem>
            ))}
            <MenuItem destructive label="Destructive Item" onSelect={() => onPick('Destructive Item')}><span className="flex items-center gap-xs"><TrashIcon size={20} />Destructive Item</span></MenuItem>
        </>
    )
}

/** A settings row that names its switch with its own text: the case ToggleBase is for (the switch is named by `aria-labelledby`). */
function SettingRow({title, caption, defaultChecked}: {title: string; caption: string; defaultChecked?: boolean}) {
    const id = useId()
    return (
        <div className="flex w-full items-center justify-between gap-xl py-density-sm">
            <div className="flex min-w-0 flex-col">
                <span id={id} className="body-md-medium text-text-primary">{title}</span>
                <span className="body-sm text-text-tertiary">{caption}</span>
            </div>
            <ToggleBase aria-labelledby={id} defaultChecked={defaultChecked} />
        </div>
    )
}

/**
 * Components → Menus. Figma 3341:6641 gives the intro and the overflow example; the rest documents the Selections
 * family the way Storybook has it — Menu Item, Menu surface, Dropdown, Checkbox and Radio, Toggle and ToggleBase — since the
 * design is thin here (Tej 2026-09-08; Checkbox, Radio and ToggleBase added 2026-12-10).
 */
export default function MenusContent() {
    const [picked, setPicked] = useState<string | null>(null)
    const [live, setLive] = useState(true)
    const [sort, setSort] = useState('volume')
    const [league, setLeague] = useState('nfl')
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="flex flex-col gap-density-md header-2xl text-text-secondary">
                <p>Menus are a simple component, but can be opened from many different components and have a variety of actions or content within them.</p>
                <p>Everything on this page shares one row — the Menu Item. The popup menu, the inline menu surface and the dropdown are the same rows in different hosts, so a settings panel, a filter list and a select all read the same.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Menu Example"
                    elevation={2}
                    intro={<p className="body-xl">This example features a menu coming out of an overflow button. Arrow keys move through the items, typing jumps to a match, Enter picks one, Escape closes it, and focus returns to the button.</p>}
                >
                    <Well>
                        <Labelled label="From an overflow button">
                            <div className="flex items-center gap-xl">
                                <Menu trigger={<IconButton hierarchy="secondary" size="md" circle icon={DotsThreeVerticalIcon} aria-label="More actions" />}>
                                    <OverflowItems onPick={setPicked} />
                                </Menu>
                                <span className="body-sm text-text-tertiary">{picked ? `picked: ${picked}` : 'open the menu'}</span>
                            </div>
                        </Labelled>
                        <Labelled label="From a button — action items, a checkbox item that stays open, and a radio group">
                            <Menu trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Markets</Button>}>
                                <MenuItem onSelect={() => setPicked('Open Markets')}>Open Markets</MenuItem>
                                <MenuItem onSelect={() => setPicked('Closing Soon')}>Closing Soon</MenuItem>
                                <MenuItem type="checkbox" selected={live} onSelectedChange={setLive}>Live only</MenuItem>
                                <MenuItemGroup type="radio" value={sort} onValueChange={setSort} aria-label="Sort">
                                    <MenuItem value="volume">Sort by volume</MenuItem>
                                    <MenuItem value="newest">Sort by newest</MenuItem>
                                </MenuItemGroup>
                            </Menu>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Menu Item"
                    elevation={3}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>The one selection row. Three types decide the glyph and the behavior: a checkbox (many can be on), single-select (an action, with a trailing check while it is the current one) and a radio (one of a group). On its own the row is a pill; inside a menu, a surface or a dropdown the host squares it off and sets its size.</p>
                            <p>States are hover, selected, selected-and-hovered and disabled — all read off the row's fill and ink, so they look the same in every host.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Types — checkbox, single-select, and a radio group">
                            <div className="flex flex-wrap items-start gap-xl">
                                <MenuItem type="checkbox" defaultSelected className="w-max">Checkbox row</MenuItem>
                                <MenuItem type="single" defaultSelected className="w-max">Single-select row</MenuItem>
                                <MenuItemGroup type="radio" value={league} onValueChange={setLeague} aria-label="League" className="flex flex-row flex-wrap gap-xs">
                                    <MenuItem value="nfl" className="w-max">NFL</MenuItem>
                                    <MenuItem value="nba" className="w-max">NBA</MenuItem>
                                    <MenuItem value="mlb" className="w-max">MLB</MenuItem>
                                </MenuItemGroup>
                            </div>
                        </Labelled>
                        <Labelled label="States — default, selected, disabled (hover any of them)">
                            <div className="flex flex-wrap items-start gap-xl">
                                <MenuItem className="w-max">Default</MenuItem>
                                <MenuItem defaultSelected className="w-max">Selected</MenuItem>
                                <MenuItem disabled className="w-max">Disabled</MenuItem>
                                <MenuItem disabled defaultSelected className="w-max">Selected, disabled</MenuItem>
                            </div>
                        </Labelled>
                        <Labelled label="Sizes — small, medium, large and display, each with its own text, glyph and row height">
                            <div className="flex flex-wrap items-start gap-xl">
                                {SIZES.map(([size, label]) => <MenuItem key={size} size={size} defaultSelected={size === 'md'} className="w-max">{label}</MenuItem>)}
                            </div>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Menu Surface"
                    elevation={4}
                    intro={<p className="body-xl">The floating surface that holds the rows — corner-lg, subtle stroke, elevation-1 fill with the mist shadow — used inline with no popup. Its rows are the real controls, so a settings panel or a filter card is a menu surface full of menu items. Add the search bar to filter the rows by label as you type; it sizes with the surface.</p>}
                >
                    <Well>
                        <Labelled label="A settings panel — checkbox rows on the surface">
                            <MenuSurface size="md" className="w-full max-w-[360px]">
                                <MenuItem defaultSelected>Email me about new markets</MenuItem>
                                <MenuItem>Push notifications</MenuItem>
                                <MenuItem defaultSelected>Weekly digest</MenuItem>
                                <MenuItem disabled>SMS (coming soon)</MenuItem>
                            </MenuSurface>
                        </Labelled>
                        <Labelled label="With the search bar — type to filter the rows">
                            <MenuSurface size="md" search="Search palettes…" className="w-full max-w-[360px]">
                                {PALETTES.map((p) => <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>)}
                            </MenuSurface>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Dropdowns"
                    elevation={5}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>A dropdown is a menu attached to a field: the pill trigger shows the choice, the popup holds the rows. The trigger has five states — default, hover, single value, multi value ("N Selected") and active, with the primary-ink outline and the caret flipped while the popup is open.</p>
                            <p>Three ways to pick: single (a trailing check on the current row), radio (a leading radio), or multiple (checkbox rows, and the popup stays open while you pick). A long list opens under or over its field with the current choice in the middle, shows eight and a half rows at most, and fades any edge that hides more options. A searchable dropdown adds a search bar to the top of the popup, filtering the options as you type.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Selection modes — single, radio, multiple, and searchable">
                            <div className="grid w-full grid-cols-1 items-start gap-xl md:grid-cols-2">
                                <Dropdown size="lg" label="Palette" placeholder="Pick a palette" options={PALETTES} />
                                <Dropdown size="lg" label="Palette (radio)" type="radio" placeholder="Pick a palette" options={PALETTES} />
                                <Dropdown size="lg" label="Palettes (multiple)" placeholder="Pick several" options={PALETTES} multiple />
                                <Dropdown size="lg" label="Palette (searchable)" placeholder="Search palettes" options={PALETTES} searchable helper="Type to filter." />
                            </div>
                        </Labelled>
                        <Labelled label="Sizes — the trigger on the control scale, SM to XL, plus Display; the popup rows follow">
                            <div className="flex w-full flex-col gap-xl">
                                {DROPDOWN_SIZES.map(([size, label]) => <Dropdown key={size} size={size} aria-label={`${label} dropdown`} placeholder={`${label} dropdown`} options={PALETTES} fieldClassName="w-full max-w-[420px]" />)}
                            </div>
                        </Labelled>
                        <Labelled label="Label, tooltip, leading icon, helper — and disabled">
                            <div className="grid w-full grid-cols-1 items-start gap-xl md:grid-cols-2">
                                <Dropdown size="lg" label="Region" tooltip="Where your markets are listed." icon={GlobeIcon} placeholder="Choose a region" options={[{value: 'us', label: 'United States'}, {value: 'uk', label: 'United Kingdom'}, {value: 'eu', label: 'European Union'}]} helper="You can change this later." />
                                <Dropdown size="lg" label="Region" icon={GlobeIcon} placeholder="Unavailable" options={PALETTES} disabled helper="Set by your organization." />
                            </div>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Checkbox and Radio"
                    elevation={5}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>Checkboxes and radios are the menu item's marks, made for forms. They leave the row behind, so there's no wash, no pill, and nothing stretching to fill its container. The label is part of the hit target and hover only moves the ink, which means a ticked box reads as something you agreed to rather than a menu option you happen to be sitting on.</p>
                            <p>Use a checkbox for an option that applies when the form is sent, like accepting the terms, or for a list where any number can be on. Use radios when exactly one of a few options can be picked and they should all stay in view. Radios always live in a group, because a lone radio is just a checkbox that can't be unchecked. And when a choice should take effect the moment it flips, that's a toggle.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Checkboxes in a form, where the label is part of the hit target">
                            <div className="flex flex-col items-start gap-xs">
                                <Checkbox>I accept the terms and conditions</Checkbox>
                                <Checkbox defaultChecked>Email me when a new version ships</Checkbox>
                                <Checkbox disabled>Text me too (coming soon)</Checkbox>
                            </div>
                        </Labelled>
                        <Labelled label="Radios in a group: one of many, and the arrow keys move between them">
                            <RadioGroup defaultValue="annually" aria-label="Billing" className="flex flex-col items-start gap-xs">
                                <Radio value="monthly">Billed monthly</Radio>
                                <Radio value="annually">Billed annually</Radio>
                                <Radio value="lifetime" disabled>Lifetime (coming soon)</Radio>
                            </RadioGroup>
                        </Labelled>
                        <Labelled label="Sizes, shared by both: small, medium, large, and display">
                            <div className="flex flex-wrap items-center gap-xl">
                                {SIZES.map(([size, label]) => <Checkbox key={size} size={size} defaultChecked={size === 'md'}>{label}</Checkbox>)}
                            </div>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Toggle"
                    elevation={5}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>For a single on/off choice, a switch says it faster than a menu. Two sizes, medium and large; hover lifts the track, disabled dims it. Space and Enter flip it, and it carries a hidden input so it posts with a form.</p>
                            <p>The switch on its own is ToggleBase: the same track without the label row, for a settings list or a table that already names it with its own text. It still needs a name for screen readers, so give it an aria-label or point it at that text.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Medium and large, on and off">
                            <div className="flex flex-wrap items-center gap-xl">
                                <Toggle defaultChecked label="Notifications" />
                                <Toggle label="Autoplay" />
                                <Toggle size="lg" defaultChecked label="Dark mode" />
                                <Toggle size="lg" label="Reduce motion" />
                            </div>
                        </Labelled>
                        <Labelled label="Disabled">
                            <div className="flex flex-wrap items-center gap-xl">
                                <Toggle disabled defaultChecked label="Managed by policy" />
                                <Toggle disabled label="Unavailable" />
                            </div>
                        </Labelled>
                        <Labelled label="ToggleBase, the bare switch: medium and large, off and on">
                            <div className="flex flex-wrap items-center gap-xl">
                                {/* Each named for what it turns on, never for whether it is (Toggle's Content rule). */}
                                <ToggleBase aria-label="Sound" />
                                <ToggleBase aria-label="Live odds" defaultChecked />
                                <ToggleBase size="lg" aria-label="Haptics" />
                                <ToggleBase size="lg" aria-label="Captions" defaultChecked />
                            </div>
                        </Labelled>
                        <Labelled label="In a settings list that names each switch with its own text">
                            <div className="flex w-full max-w-[420px] flex-col">
                                <SettingRow title="Price alerts" caption="When a market you follow moves" defaultChecked />
                                <SettingRow title="Weekly digest" caption="Every Monday morning" />
                            </div>
                        </Labelled>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
