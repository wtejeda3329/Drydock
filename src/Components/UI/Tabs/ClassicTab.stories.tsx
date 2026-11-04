import type {Meta, StoryObj} from '@storybook/react-vite';
import {CaretDownIcon, TrendUpIcon} from '@phosphor-icons/react';
import {ClassicTab, type ClassicTabProps} from './ClassicTab';
import {TabList, Tabs} from './Tabs';

const row = {display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap"} as const;

type SoloProps = Omit<ClassicTabProps, "value"> & {active?: boolean};

/** One tab in its own Tabs root, so `active` can be shown statically. */
function Solo({active = false, ...props}: SoloProps) {
    return (
        <Tabs value={active ? "tab" : "other"}>
            <TabList className="inline-flex">
                <ClassicTab value="tab" {...props} />
            </TabList>
        </Tabs>
    );
}

const meta: Meta<SoloProps> = {
    title: "Components/Universal/Tabs/ClassicTab",
    component: Solo,
    args: {
        children: "Trending",
        size: "sm",
        active: false,
        disabled: false,
    },
    argTypes: {
        size: {control: "select", options: ["lg", "md", "sm"]},
        active: {control: "boolean"},
        disabled: {control: "boolean"},
        icon: {control: false},
        trailingIcon: {control: false},
    },
};

export default meta;

type Story = StoryObj<SoloProps>;

export const Playground: Story = {};

export const Active: Story = {
    args: {active: true},
};

export const Sizes: Story = {
    render: (args) => (
        <div style={row}>
            <Solo {...args} size="display">Display</Solo>
            <Solo {...args} size="lg">Large</Solo>
            <Solo {...args} size="md">Medium</Solo>
            <Solo {...args} size="sm">Small</Solo>
        </div>
    ),
};

/**
 * Display is not a bigger Large. Two things change: the label leaves Brand
 * Label Text for the DISPLAY typeface at `display-3xl-bold`, and the selected
 * underline is the Brand Gradient rather than a flat `primary-action` — the
 * same secondary-accent → tertiary-action → splash-1 → primary-action ramp
 * the brand uses elsewhere, so it re-themes with the brand.
 */
export const Display: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24}}>
            <div style={row}>
                <Solo {...args} size="display">Default</Solo>
                <Solo {...args} size="display" data-hover="">Hover</Solo>
                <Solo {...args} size="display" active>Selected</Solo>
            </div>
            <div style={row}>
                <Solo {...args} size="lg" active>Large, for contrast</Solo>
                <Solo {...args} size="display" active>Display</Solo>
            </div>
        </div>
    ),
};

export const States: Story = {
    render: (args) => (
        <div style={row}>
            <Solo {...args}>Default</Solo>
            <Solo {...args} data-hover="">Hover</Solo>
            <Solo {...args} active>Active</Solo>
            <Solo {...args} disabled>Disabled</Solo>
        </div>
    ),
};

export const Icons: Story = {
    render: (args) => (
        <div style={row}>
            <Solo {...args} icon={TrendUpIcon}>Leading</Solo>
            <Solo {...args} trailingIcon={CaretDownIcon}>Trailing</Solo>
            <Solo {...args} icon={TrendUpIcon} trailingIcon={CaretDownIcon} active>Both</Solo>
        </div>
    ),
};

export const Focused: Story = {
    args: {className: "outline-2 outline-offset-4 outline-primary-action rounded-xs"},
};

/* ── Full matrix ───────────────────────────────────────────────────────── */
const SIZES = ["display", "lg", "md", "sm"] as const;
const STATES = [
    {label: "Default", props: {}},
    {label: "Hover", props: {"data-hover": ""}},
    {label: "Active", props: {active: true}},
    {label: "Disabled", props: {disabled: true}},
] as const;

function MatrixTable({icons}: { icons: boolean }) {
    const cell = {padding: "8px 16px", verticalAlign: "middle"} as const;
    return (
        <div className="rounded-md border border-stroke-subtle" style={{padding: 16, overflowX: "auto"}}>
            <table style={{borderCollapse: "collapse"}}>
                <thead>
                    <tr>
                        <th style={cell}><span className="sr-only">State</span></th>
                        {SIZES.map((s) => (
                            <th key={s} style={{...cell, textAlign: "left"}} className="body-sm-semibold text-text-secondary">{s}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {STATES.map((st) => (
                        <tr key={st.label}>
                            <td style={cell} className="body-sm text-text-tertiary">{st.label}</td>
                            {SIZES.map((s) => (
                                <td key={s} style={cell}>
                                    <Solo size={s} icon={icons ? TrendUpIcon : undefined} trailingIcon={icons ? CaretDownIcon : undefined} {...st.props}>
                                        Trending
                                    </Solo>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/** The complete Figma set — 3 states (+ disabled) × 3 sizes, with and without icons. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>Label only</h2>
                <MatrixTable icons={false} />
            </section>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>With icons</h2>
                <MatrixTable icons />
            </section>
        </div>
    ),
};
