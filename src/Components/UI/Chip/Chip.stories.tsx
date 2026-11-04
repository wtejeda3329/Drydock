import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {CaretDownIcon, FunnelIcon, StarIcon} from '@phosphor-icons/react';
import {Chip} from './Chip';

const row = {display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap"} as const;

const meta: Meta<typeof Chip> = {
    title: "Components/Universal/Chip & Filter Row/Chip",
    component: Chip,
    args: {
        children: "Tooltips",
    },
    argTypes: {
        size: {
            control: "select",
            options: ["lg", "md", "sm", "xs"],
        },
        selected: {control: "boolean"},
        dismissible: {control: "boolean"},
        elevated: {control: "boolean"},
        disabled: {control: "boolean"},
        leadingIcon: {control: false},
        trailingIcon: {control: false},
    },
};

export default meta;

type Story = StoryObj<typeof Chip>;

export const Playground: Story = {};

export const Selected: Story = {
    args: {selected: true},
};

export const Sizes: Story = {
    render: (args) => (
        <div style={row}>
            <Chip {...args} size="lg">Large</Chip>
            <Chip {...args} size="md">Medium</Chip>
            <Chip {...args} size="sm">Small</Chip>
            <Chip {...args} size="xs">Xs</Chip>
        </div>
    ),
};

export const Icons: Story = {
    render: (args) => (
        <div style={row}>
            <Chip {...args} leadingIcon={FunnelIcon}>Leading</Chip>
            <Chip {...args} trailingIcon={CaretDownIcon}>Trailing</Chip>
            <Chip {...args} leadingIcon={StarIcon} trailingIcon={CaretDownIcon}>Both</Chip>
        </div>
    ),
};

/** `dismissible` shows a trailing × while the chip is selected. `FilterRow` turns this on for you. */
export const Dismissible: Story = {
    args: {dismissible: true},
    render: (args) => (
        <div style={row}>
            <Chip {...args}>Unselected</Chip>
            <Chip {...args} selected>Selected</Chip>
            <Chip {...args} selected trailingIcon={CaretDownIcon}>× replaces the trailing icon</Chip>
        </div>
    ),
};

/** `elevated` adds the Mist Shadow md (three mist layers + inset + backdrop blur) for chips floating over content. */
export const Elevated: Story = {
    args: {elevated: true},
    render: (args) => (
        <div style={{...row, padding: 24, borderRadius: 12}} className="bg-surface-elevation-1">
            <Chip {...args}>Default</Chip>
            <Chip {...args} selected>Selected</Chip>
        </div>
    ),
};

export const Disabled: Story = {
    args: {disabled: true},
    render: (args) => (
        <div style={row}>
            <Chip {...args}>Default</Chip>
            <Chip {...args} selected>Selected</Chip>
        </div>
    ),
};

function ControlledExample() {
    const [selected, setSelected] = useState(false);
    return (
        <div style={{...row, flexDirection: "column", alignItems: "flex-start"}}>
            <Chip selected={selected} onSelectedChange={setSelected} leadingIcon={StarIcon}>
                Favorites
            </Chip>
            <span className="body-sm text-text-secondary">selected: {String(selected)}</span>
        </div>
    );
}

/** Standalone chips are controlled via `selected` / `onSelectedChange`, or uncontrolled via `defaultSelected`. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

export const Focused: Story = {
    args: {
        className: "outline-2 outline-offset-2 outline-primary-action",
    },
};

/* ── Full matrix ─────────────────────────────────────────────────────────
 * Every Figma variant: State (Default / Hover / Selected / SelectedHover)
 * × Size × Disabled. Hover is rendered statically via `data-hover`.
 */
const SIZES = ["lg", "md", "sm", "xs"] as const;
const STATES = [
    {label: "Default", props: {}},
    {label: "Hover", props: {"data-hover": ""}},
    {label: "Selected", props: {selected: true}},
    {label: "Selected · Hover", props: {selected: true, "data-hover": ""}},
    {label: "Disabled", props: {disabled: true}},
    {label: "Selected · Disabled", props: {selected: true, disabled: true}},
] as const;

function MatrixTable({icons}: { icons: boolean }) {
    const cell = {padding: "8px 12px", verticalAlign: "middle"} as const;
    const head = "body-sm-semibold text-text-secondary";
    return (
        <div className="rounded-md border border-stroke-subtle" style={{padding: 16, overflowX: "auto"}}>
            <table style={{borderCollapse: "collapse"}}>
                <thead>
                    <tr>
                        <th style={cell}><span className="sr-only">State</span></th>
                        {SIZES.map((s) => (
                            <th key={s} style={{...cell, textAlign: "left"}} className={head}>
                                {s}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {STATES.map((st) => (
                        <tr key={st.label}>
                            <td style={cell} className="body-sm text-text-tertiary">
                                {st.label}
                            </td>
                            {SIZES.map((s) => (
                                <td key={s} style={cell}>
                                    <Chip
                                        size={s}
                                        leadingIcon={icons ? FunnelIcon : undefined}
                                        trailingIcon={icons ? CaretDownIcon : undefined}
                                        {...st.props}
                                    >
                                        Tooltips
                                    </Chip>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/** The complete Figma set — 4 states (+ 2 disabled) × 4 sizes, with and without icons. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>With icons</h2>
                <MatrixTable icons />
            </section>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>Label only</h2>
                <MatrixTable icons={false} />
            </section>
        </div>
    ),
};
