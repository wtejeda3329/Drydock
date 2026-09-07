import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Toggle} from './Toggle';

const row = {display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap"} as const;

const meta: Meta<typeof Toggle> = {
    title: "Components/Universal/Selections, Dropdown, & Menu/Toggle",
    component: Toggle,
    args: {
        size: "md",
        disabled: false,
        "aria-label": "Notifications",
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
            <Toggle {...args} size="md" aria-label="Medium" />
            <Toggle {...args} size="md" aria-label="Medium on" defaultChecked />
            <Toggle {...args} size="lg" aria-label="Large" />
            <Toggle {...args} size="lg" aria-label="Large on" defaultChecked />
        </div>
    ),
};

/** `label` renders a visible label wired to the switch; `labelSide` puts it before or after the track. */
export const WithLabel: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 16}}>
            <Toggle {...args} aria-label={undefined} label="Email me about new markets" />
            <Toggle {...args} aria-label={undefined} label="Dark mode" labelSide="start" defaultChecked />
        </div>
    ),
};

function ControlledExample() {
    const [on, setOn] = useState(false);
    return (
        <div style={{display: "grid", gap: 12}}>
            <Toggle checked={on} onCheckedChange={setOn} label="Live odds" />
            <span className="body-lg text-text-secondary">checked: {String(on)}</span>
        </div>
    );
}

export const Controlled: Story = {
    render: () => <ControlledExample />,
};

export const Disabled: Story = {
    render: (args) => (
        <div style={row}>
            <Toggle {...args} disabled aria-label="Off, disabled" />
            <Toggle {...args} disabled defaultChecked aria-label="On, disabled" />
        </div>
    ),
};

/** The complete Figma set — On × State × Size. Hover is rendered statically via `data-hover`. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {(["md", "lg"] as const).map((size) => (
                <section key={size}>
                    <h2 className="header-sm-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "grid", gridTemplateColumns: "100px auto auto", rowGap: 20, columnGap: 32, alignItems: "center", width: "fit-content"}}>
                        <span />
                        <span className="body-lg text-text-tertiary">Off</span>
                        <span className="body-lg text-text-tertiary">On</span>
                        <span className="body-lg text-text-tertiary">Default</span>
                        <Toggle size={size} aria-label="Off" />
                        <Toggle size={size} aria-label="On" defaultChecked />
                        <span className="body-lg text-text-tertiary">Hover</span>
                        <Toggle size={size} aria-label="Off, hover" {...({"data-hover": ""} as object)} />
                        <Toggle size={size} aria-label="On, hover" defaultChecked {...({"data-hover": ""} as object)} />
                        <span className="body-lg text-text-tertiary">Disabled</span>
                        <Toggle size={size} aria-label="Off, disabled" disabled />
                        <Toggle size={size} aria-label="On, disabled" disabled defaultChecked />
                    </div>
                </section>
            ))}
        </div>
    ),
};
