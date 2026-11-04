import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {MenuItem, MenuItemGroup, type MenuItemSize, type MenuItemType} from './MenuItem';

const col = {display: "grid", gap: 8, width: 245} as const;
const SIZES: MenuItemSize[] = ["sm", "md", "lg", "display"];
const TYPES: MenuItemType[] = ["checkbox", "single", "radio"];
const TYPE_LABEL: Record<MenuItemType, string> = {checkbox: "Checkbox", single: "Single-Select", radio: "Radio"};

const meta: Meta<typeof MenuItem> = {
    title: "Components/Universal/Selections, Dropdown, & Menu/MenuItem",
    component: MenuItem,
    args: {
        children: "Open Markets",
        size: "sm",
        type: "checkbox",
        pill: true,
        disabled: false,
    },
    argTypes: {
        size: {control: "select", options: SIZES},
        type: {control: "select", options: TYPES},
        pill: {control: "boolean"},
        selected: {control: "boolean"},
        disabled: {control: "boolean"},
        onSelectedChange: {control: false},
        onSelect: {control: false},
    },
    render: (args) => (
        <div style={{width: args.size === "display" ? 300 : 245}}>
            <MenuItem {...args} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof MenuItem>;

export const Playground: Story = {};

export const Selected: Story = {
    args: {defaultSelected: true},
};

/** Standalone, each type is a real control: a checkbox, a pressed toggle, or a radio inside a `MenuItemGroup`. */
export const Types: Story = {
    render: ({type: ignoredType, ...args}) => (
        void ignoredType,
        <div style={{display: "grid", gap: 24, gridTemplateColumns: "repeat(3, 245px)"}}>
            <div style={col}>
                <span className="body-sm text-text-tertiary">checkbox</span>
                <MenuItem {...args} type="checkbox">Open Markets</MenuItem>
                <MenuItem {...args} type="checkbox" defaultSelected>Closed Markets</MenuItem>
            </div>
            <div style={col}>
                <span className="body-sm text-text-tertiary">single (toggle)</span>
                <MenuItem {...args} type="single">Open Markets</MenuItem>
                <MenuItem {...args} type="single" defaultSelected>Closed Markets</MenuItem>
            </div>
            <div style={col}>
                <span className="body-sm text-text-tertiary">radio (group)</span>
                <MenuItemGroup type="radio" defaultValue="closed" aria-label="Market status">
                    <MenuItem {...args} type="radio" value="open">Open Markets</MenuItem>
                    <MenuItem {...args} type="radio" value="closed">Closed Markets</MenuItem>
                </MenuItemGroup>
            </div>
        </div>
    ),
};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 12, width: 300}}>
            {SIZES.map((size) => (
                <MenuItem key={size} {...args} size={size}>
                    {size}
                </MenuItem>
            ))}
        </div>
    ),
};

/** `pill={false}` — the edge-to-edge row used inside menus. */
export const Row: Story = {
    args: {pill: false},
};

function GroupExample() {
    const [value, setValue] = useState("nfl");
    return (
        <div style={{display: "grid", gap: 24, gridTemplateColumns: "repeat(2, 245px)", alignItems: "start"}}>
            <MenuItemGroup type="radio" value={value} onValueChange={setValue} aria-label="League">
                <MenuItem value="nfl">NFL</MenuItem>
                <MenuItem value="nba">NBA</MenuItem>
                <MenuItem value="mlb">MLB</MenuItem>
            </MenuItemGroup>
            <MenuItemGroup type="single" value={value} onValueChange={setValue} aria-label="League">
                <MenuItem value="nfl">NFL</MenuItem>
                <MenuItem value="nba">NBA</MenuItem>
                <MenuItem value="mlb">MLB</MenuItem>
            </MenuItemGroup>
            <span className="body-sm text-text-secondary" style={{gridColumn: "1 / -1"}}>value: {value} · arrow keys move between rows</span>
        </div>
    );
}

/** One-of-many rows: a Base UI RadioGroup with roving focus. `type="single"` swaps the radio glyph for a trailing check. */
export const Group: Story = {
    render: () => <GroupExample />,
};

export const Disabled: Story = {
    render: (args) => (
        <div style={col}>
            <MenuItem {...args} disabled>Open Markets</MenuItem>
            <MenuItem {...args} disabled defaultSelected>Closed Markets</MenuItem>
        </div>
    ),
};

const STATES: Array<{label: string; props: Record<string, unknown>}> = [
    {label: "Default", props: {}},
    {label: "Hover", props: {"data-hover": ""}},
    {label: "Selected", props: {defaultSelected: true}},
    {label: "Selected + Hover", props: {defaultSelected: true, "data-hover": ""}},
    {label: "Disabled", props: {disabled: true}},
    {label: "Disabled + Selected", props: {disabled: true, defaultSelected: true}},
];

/** The complete Figma set — Type × Size (pill and row) × State × Selected. Hover is rendered statically via `data-hover`. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {TYPES.map((type) => (
                <section key={type} style={{minWidth: 0}}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{TYPE_LABEL[type]}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, overflowX: "auto"}}>
                        <table style={{borderCollapse: "separate", borderSpacing: 16}}>
                            <thead>
                                <tr>
                                    {/* The corner cell heads the column of state names; it is blank by design, so it carries its name for screen readers only. */}
                                    <th><span className="sr-only">State</span></th>
                                    {SIZES.flatMap((size) => [
                                        <th key={`${size}-pill`} className="body-sm text-text-tertiary" style={{fontWeight: 400, textAlign: "left"}}>{size} · pill</th>,
                                        <th key={`${size}-row`} className="body-sm text-text-tertiary" style={{fontWeight: 400, textAlign: "left"}}>{size} · row</th>,
                                    ])}
                                </tr>
                            </thead>
                            <tbody>
                                {STATES.map((state) => (
                                    <tr key={state.label}>
                                        <td className="body-sm text-text-tertiary" style={{whiteSpace: "nowrap"}}>{state.label}</td>
                                        {SIZES.flatMap((size) => [
                                            <td key={`${size}-pill`}>
                                                <div style={{width: size === "display" ? 300 : 245}}>
                                                    <MenuItem type={type} size={size} {...(state.props as object)}>Open Markets</MenuItem>
                                                </div>
                                            </td>,
                                            <td key={`${size}-row`}>
                                                <div style={{width: size === "display" ? 300 : 245}}>
                                                    <MenuItem type={type} size={size} pill={false} {...(state.props as object)}>Open Markets</MenuItem>
                                                </div>
                                            </td>,
                                        ])}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            ))}
        </div>
    ),
};
