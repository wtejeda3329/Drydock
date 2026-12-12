import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, spyOn, userEvent, waitFor, within} from 'storybook/test';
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

/**
 * What the stylesheet gives a row on a touch screen: the `min-height` declared for it under `(pointer: coarse)`, or
 * null when there is none. A test can't turn this browser into a touch screen, so it reads the rule itself; the rows
 * were measured under a real touch pointer when the rule was written (44, where Small had been 40).
 */
function touchMinHeight(): string | null {
    const walk = (rules: CSSRuleList, coarse: boolean, mine: boolean): string | null => {
        for (const rule of rules) {
            const nowCoarse = coarse || (rule instanceof CSSMediaRule && /pointer:\s*coarse/.test(rule.conditionText));
            const nowMine = mine || ((rule as CSSStyleRule).selectorText ?? "").includes("pointer-coarse\\:min-h-11");
            const declared = (rule as CSSStyleRule).style?.minHeight;
            if (nowCoarse && nowMine && declared) return declared;
            const inner = (rule as CSSGroupingRule).cssRules;
            const found = inner ? walk(inner, nowCoarse, nowMine) : null;
            if (found) return found;
        }
        return null;
    };
    for (const sheet of document.styleSheets) {
        const found = walk(sheet.cssRules, false, false);
        if (found) return found;
    }
    return null;
}

/**
 * ★ On a touch screen a row is never under a thumb's 44 (Tej, 2026-12-08). A row's height follows its text and the
 * density, so it can be well under that: these are at the tight density, where Small is about 34 under a mouse and
 * only Display clears 44. Under a finger each of them is at least 44. It is a minimum on the row itself, so it
 * holds wherever a row sits: on its own, in a `Menu`, in a `Dropdown`. Open this story on a phone to see it.
 */
export const OnATouchScreen: Story = {
    render: () => (
        <div data-density="tight" style={{...col, gap: 2}}>
            {SIZES.map((size) => (
                <MenuItem key={size} size={size} pill={false} type="single" defaultSelected={size === "sm"}>
                    {size === "sm" ? "Small" : size === "md" ? "Medium" : size === "lg" ? "Large" : "Display"}
                </MenuItem>
            ))}
        </div>
    ),
    play: async ({canvasElement}) => {
        const rows = [...canvasElement.querySelectorAll<HTMLElement>("button, [role='radio'], [role='checkbox']")];
        await expect(rows.length).toBe(SIZES.length);
        // Every row asks for the minimum, whatever its size.
        for (const row of rows) await expect(row.classList.contains("pointer-coarse:min-h-11")).toBe(true);
        // And the stylesheet answers, only under a coarse pointer, with 44px.
        const declared = touchMinHeight();
        await expect(declared).not.toBeNull();
        const probe = document.createElement("div");
        probe.style.minHeight = declared ?? "";
        canvasElement.firstElementChild?.append(probe);
        const resolved = getComputedStyle(probe).minHeight;
        probe.remove();
        await expect(resolved).toBe("44px");
        // Under this browser's fine pointer the rule is at rest (Small keeps its own height, under 44 at this
        // density); under a finger no row is.
        const heights = rows.map((row) => row.getBoundingClientRect().height);
        if (window.matchMedia("(pointer: coarse)").matches) await expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
        else await expect(heights[0]).toBeLessThan(44);
    },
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

function GroupOnSelectExample() {
    const [picked, setPicked] = useState("none");
    return (
        <div style={{display: "grid", gap: 12, width: 245}}>
            <MenuItemGroup type="radio" defaultValue="nfl" aria-label="League">
                {["nfl", "nba", "mlb"].map((league) => (
                    <MenuItem key={league} value={league} onSelect={() => setPicked(league)}>
                        {league.toUpperCase()}
                    </MenuItem>
                ))}
            </MenuItemGroup>
            <span className="body-sm text-text-secondary">last onSelect: {picked}</span>
        </div>
    );
}

/** In a `MenuItemGroup` a row's own `onSelect` fires when the group's value becomes the row's: by a click or the arrow keys. */
export const GroupRowOnSelect: Story = {
    name: "Group Row's onSelect",
    render: () => <GroupOnSelectExample />,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole("radio", {name: "NBA"}));
        await waitFor(() => expect(canvas.getByText("last onSelect: nba")).toBeVisible());
        await userEvent.keyboard("{ArrowDown}");
        await waitFor(() => expect(canvas.getByRole("radio", {name: "MLB"})).toBeChecked());
        await waitFor(() => expect(canvas.getByText("last onSelect: mlb")).toBeVisible());
    },
};

/**
 * In a group, the group's `value` / `defaultValue` says which row is on: a row's own `selected` / `defaultSelected` do
 * nothing there, and in development Drydock warns about them.
 */
export const GroupValueRules: Story = {
    name: "Group's Value Rules",
    beforeEach: () => {
        const warn = spyOn(console, "warn").mockImplementation(() => {});
        return () => warn.mockRestore();
    },
    render: () => (
        <div style={{width: 245}}>
            <MenuItemGroup type="radio" defaultValue="nfl" aria-label="League">
                <MenuItem value="nfl">NFL</MenuItem>
                <MenuItem value="nba" defaultSelected>NBA</MenuItem>
            </MenuItemGroup>
        </div>
    ),
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByRole("radio", {name: "NFL"})).toBeChecked();
        await expect(canvas.getByRole("radio", {name: "NBA"})).not.toBeChecked();
        await waitFor(() => expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("MenuItemGroup")));
    },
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
