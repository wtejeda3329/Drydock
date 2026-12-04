import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {TagIcon} from '@phosphor-icons/react';
import {Dropdown, type DropdownOption, type DropdownSize, type DropdownValue} from './Dropdown';

const SIZES: DropdownSize[] = ["sm", "md", "lg", "display"];
const OPTIONS: DropdownOption[] = [
    {value: "open", label: "Open Markets"},
    {value: "closed", label: "Closed Markets"},
    {value: "live", label: "Live Markets"},
    {value: "settled", label: "Settled Markets"},
    {value: "politics", label: "Politics"},
    {value: "sports", label: "Sports"},
    {value: "entertainment", label: "Entertainment", disabled: true},
];
const width = (size: DropdownSize) => (size === "display" ? 420 : 247);

const meta: Meta<typeof Dropdown> = {
    title: "Components/Universal/Selections, Dropdown, & Menu/Dropdown",
    component: Dropdown,
    args: {
        size: "sm",
        label: "Category",
        placeholder: "Open Markets",
        options: OPTIONS,
        multiple: false,
        searchable: false,
        type: "single",
        disabled: false,
        genericMenu: false,
    },
    argTypes: {
        genericMenu: {control: "boolean"},
        required: {control: "boolean"},
        error: {control: "text"},
        invalid: {control: "boolean"},
        size: {control: "select", options: SIZES},
        type: {control: "select", options: ["single", "radio"]},
        multiple: {control: "boolean"},
        searchable: {control: "boolean"},
        disabled: {control: "boolean"},
        label: {control: "text"},
        tooltip: {control: "text"},
        helper: {control: "text"},
        placeholder: {control: "text"},
        options: {control: false},
        icon: {control: false},
        triggerProps: {control: false},
        onValueChange: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => (
        <div style={{width: width(args.size ?? "sm")}}>
            <Dropdown {...args} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof Dropdown>;

export const Playground: Story = {};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, justifyItems: "start"}}>
            {SIZES.map((size) => (
                <div key={size} style={{width: width(size)}}>
                    <Dropdown {...args} size={size} />
                </div>
            ))}
        </div>
    ),
};

/** Default · Hover · Single-Value · Multi-Value · Active. Hover and Active are rendered statically via `triggerProps`. */
export const States: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, width: 247}}>
            <Dropdown {...args} />
            <Dropdown {...args} triggerProps={{"data-hover": ""} as never} />
            <Dropdown {...args} defaultValue="open" />
            <Dropdown {...args} multiple defaultValue={["open", "live", "sports"]} />
            <Dropdown {...args} triggerProps={{"data-popup-open": ""} as never} />
        </div>
    ),
};

/** `multiple` turns the rows into checkboxes, keeps the popup open while picking, and shows "N Selected". */
export const Multiple: Story = {
    args: {multiple: true, defaultValue: ["open", "live"]},
};

/** `searchable` puts the Search Bar at the top of the popup; typing filters the options. */
export const Searchable: Story = {
    args: {searchable: true, searchPlaceholder: "Search markets...", multiple: true},
};

/** `type="radio"` swaps the trailing check for a leading radio glyph. */
export const Radio: Story = {
    args: {type: "radio", defaultValue: "live"},
};

export const LabelTooltipAndIcon: Story = {
    args: {tooltip: "Markets are grouped by their category.", icon: TagIcon, helper: "Pick the category to browse."},
};

function ControlledExample() {
    const [value, setValue] = useState<DropdownValue>(null);
    const [picked, setPicked] = useState<DropdownValue>([]);
    return (
        <div style={{display: "grid", gap: 24, width: 247}}>
            <Dropdown label="Category" options={OPTIONS} value={value} onValueChange={setValue} placeholder="Open Markets" />
            <span className="body-sm text-text-secondary">value: {JSON.stringify(value)}</span>
            <Dropdown label="Categories" options={OPTIONS} multiple searchable searchPlaceholder="Search markets..." value={picked} onValueChange={setPicked} placeholder="Open Markets" />
            <span className="body-sm text-text-secondary">picked: {JSON.stringify(picked)}</span>
        </div>
    );
}

/** `value` / `onValueChange` — a string (or `null`) for single, a `string[]` for `multiple`. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** A narrow trigger with longer options: the menu is at least the trigger's width and grows to fit them — never clipped at the trigger's edge. */
export const NarrowTrigger: Story = {
    name: "Narrow Trigger, Long Options",
    render: () => (
        // In a row the trigger is only as wide as its value, as in a toolbar.
        <div style={{display: "flex", minHeight: 280}}>
            <div>
            <Dropdown
                generic
                size="sm"
                aria-label="Inbox"
                defaultValue="all"
                options={[
                    {value: "all", label: "All Inboxes"},
                    {value: "home", label: "home@personal.example"},
                    {value: "work", label: "team@business.example"},
                    {value: "hello", label: "hello@business.example"},
                ]}
            />
            </div>
        </div>
    ),
};

export const Disabled: Story = {
    args: {disabled: true, defaultValue: "open"},
};

/** The complete Figma set — 5 states × 4 sizes. Active is a real open popup. */
export const Matrix: Story = {
    parameters: {
        layout: "fullscreen",
        // The matrix forces one searchable popup open per size, so four identical search landmarks sit on the page at
        // once. An app never does that — a dropdown opens one popup at a time — so the duplicate landmarks are an
        // artefact of the exhibit, not a defect (axe landmark-unique, 2026-09-14).
        a11y: {config: {rules: [{id: 'landmark-unique', enabled: false}]}},
    },
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {SIZES.map((size) => (
                <section key={size}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "grid", gridTemplateColumns: `100px ${width(size)}px`, rowGap: 24, columnGap: 16, alignItems: "start", width: "fit-content", paddingBottom: 420}}>
                        <span className="body-sm text-text-tertiary">Default</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} />
                        <span className="body-sm text-text-tertiary">Hover</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} triggerProps={{"data-hover": ""} as never} />
                        <span className="body-sm text-text-tertiary">Single-Value</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} defaultValue="open" />
                        <span className="body-sm text-text-tertiary">Multi-Value</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} multiple defaultValue={["open", "live", "sports"]} />
                        <span className="body-sm text-text-tertiary">Active</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} multiple searchable searchPlaceholder="Search markets..." defaultValue={["live"]} defaultOpen />
                    </div>
                </section>
            ))}
        </div>
    ),
};

/**
 * `genericMenu` puts the POPUP on the neutral surface while the trigger is
 * unchanged — `surface-elevation-1` over `stroke-neutral-subtle` instead of
 * the branded fill.
 *
 * It is named for the half it changes. A Dropdown is two surfaces, and only
 * the popup is wrong when it opens out of a neutral dialog: a green menu
 * over a grey card is the brand tint arriving somewhere nobody asked it to.
 *
 * Open both to see it.
 */
export const GenericMenu: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "flex", gap: 40, padding: 24, alignItems: "flex-start", flexWrap: "wrap"}}>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>Themed popup (default)</h2>
                <Dropdown size="sm" label="Category" placeholder="Open Markets" options={OPTIONS} />
            </section>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>Generic popup</h2>
                <Dropdown genericMenu size="sm" label="Category" placeholder="Open Markets" options={OPTIONS} />
            </section>
        </div>
    ),
};

const COUNTRIES: DropdownOption[] = [
    {value: "de", label: "Germany", keywords: ["Deutschland"]},
    {value: "gb", label: "United Kingdom", keywords: ["UK", "Britain", "England"]},
    {value: "tr", label: "Türkiye", keywords: ["Turkey"]},
    {value: "us", label: "United States", keywords: ["USA", "US", "America"]},
];

/**
 * Two things a searchable Dropdown does for someone typing their country:
 *
 * - **Enter takes the match.** The first match is highlighted as you type, so
 *   "germ" + Enter picks Germany — no ArrowDown first.
 * - **`keywords` are searched, never shown.** "Turkey" finds Türkiye and "USA"
 *   finds United States, and the rows read cleanly instead of carrying the
 *   alias in brackets. Search ignores case and accents ("turkiye" works too).
 */
export const SearchKeywords: Story = {
    render: () => {
        const [country, setCountry] = useState<DropdownValue>(null);
        return (
            <div style={{width: 360}}>
                <Dropdown label="Country" options={COUNTRIES} searchable searchPlaceholder="Search countries..." placeholder="Choose a country" value={country} onValueChange={setCountry} />
            </div>
        );
    },
};
