import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Toggle, ToggleBase} from './Toggle';

const row = {display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap"} as const;

const meta: Meta<typeof Toggle> = {
    title: "Components/Universal/Selections, Dropdown, & Menu/Toggle",
    component: Toggle,
    args: {
        size: "md",
        disabled: false,
        label: "Label",
        labelSide: "end",
    },
    argTypes: {
        size: {control: "select", options: ["md", "lg"]},
        checked: {control: "boolean"},
        disabled: {control: "boolean"},
        label: {control: "text"},
        labelSide: {control: "select", options: ["start", "end"]},
        onCheckedChange: {control: false},
    },
};

export default meta;

type Story = StoryObj<typeof Toggle>;

export const Playground: Story = {};

export const On: Story = {
    args: {defaultChecked: true},
};

export const Sizes: Story = {
    render: (args) => (
        <div style={row}>
            <Toggle {...args} size="md" label="Medium" />
            <Toggle {...args} size="md" label="Medium" defaultChecked />
            <Toggle {...args} size="lg" label="Large" />
            <Toggle {...args} size="lg" label="Large" defaultChecked />
        </div>
    ),
};

/** `labelSide="start"` puts the label before the track. */
export const LabelFirst: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 16}}>
            <Toggle {...args} label="Email me about new cities" />
            <Toggle {...args} label="Dark mode" labelSide="start" defaultChecked />
        </div>
    ),
};

/** A label that wraps keeps the track on its first line. */
export const WrappingLabel: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 16, width: 280}}>
            <Toggle {...args} label="Email me when a new endpoint city is available near where I travel" defaultChecked />
            <Toggle {...args} size="lg" label="A large toggle with a label long enough to wrap" />
        </div>
    ),
};

function ControlledExample() {
    const [on, setOn] = useState(false);
    return (
        <div style={{display: "grid", gap: 12}}>
            <Toggle checked={on} onCheckedChange={setOn} label="Live odds" />
            <span className="body-sm text-text-secondary">checked: {String(on)}</span>
        </div>
    );
}

export const Controlled: Story = {
    render: () => <ControlledExample />,
};

export const Disabled: Story = {
    render: (args) => (
        <div style={row}>
            <Toggle {...args} disabled label="Off, disabled" />
            <Toggle {...args} disabled defaultChecked label="On, disabled" />
        </div>
    ),
};

/** `ToggleBase`: the switch alone, for a row that labels it some other way. It needs an `aria-label`. */
export const Base: Story = {
    name: "ToggleBase",
    render: () => (
        <div style={row}>
            <ToggleBase aria-label="Medium" />
            <ToggleBase aria-label="Medium on" defaultChecked />
            <ToggleBase size="lg" aria-label="Large" />
            <ToggleBase size="lg" aria-label="Large on" defaultChecked />
        </div>
    ),
};

/** The complete Figma set — On × Hover × Size, plus Disabled. Hover is rendered statically via `data-hover`. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {(["md", "lg"] as const).map((size) => (
                <section key={size}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{size === "md" ? "Medium" : "Large"}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "grid", gridTemplateColumns: "100px auto auto", rowGap: 20, columnGap: 32, alignItems: "center", width: "fit-content"}}>
                        <span />
                        <span className="body-sm text-text-tertiary">Off</span>
                        <span className="body-sm text-text-tertiary">On</span>
                        <span className="body-sm text-text-tertiary">Default</span>
                        <Toggle size={size} label="Label" />
                        <Toggle size={size} label="Label" defaultChecked />
                        <span className="body-sm text-text-tertiary">Hover</span>
                        <Toggle size={size} label="Label" {...({"data-hover": ""} as object)} />
                        <Toggle size={size} label="Label" defaultChecked {...({"data-hover": ""} as object)} />
                        <span className="body-sm text-text-tertiary">Disabled</span>
                        <Toggle size={size} label="Label" disabled />
                        <Toggle size={size} label="Label" disabled defaultChecked />
                    </div>
                </section>
            ))}
        </div>
    ),
};
