import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, within} from 'storybook/test';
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

function DescribedExample() {
    const [focused, setFocused] = useState("none");
    return (
        <div style={{display: "grid", gap: 8}}>
            <Toggle
                label="Live odds"
                id="live-odds"
                title="Live odds"
                aria-describedby="live-odds-hint"
                onFocus={(event) => setFocused(event.currentTarget.getAttribute("role") ?? "none")}
                onBlur={() => setFocused("none")}
                className="self-start"
            />
            <span id="live-odds-hint" className="body-sm text-text-tertiary">Prices move as the game is played.</span>
            <span className="body-sm text-text-secondary">focused: {focused}</span>
        </div>
    );
}

/**
 * `aria-*`, `id`, `title`, `onFocus` and `onBlur` go to the switch, where assistive tech and focus are: a description
 * from `aria-describedby` is read with the switch. `className` and layout stay on the row.
 */
export const Described: Story = {
    render: () => <DescribedExample />,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const toggle = canvas.getByRole("switch", {name: "Live odds"});
        await expect(toggle).toHaveAttribute("aria-describedby", "live-odds-hint");
        await expect(toggle).toHaveAccessibleDescription("Prices move as the game is played.");
        await expect(toggle).toHaveAttribute("title", "Live odds");
        const row = canvasElement.querySelector("label")!;
        await expect(row).not.toHaveAttribute("aria-describedby");
        // The row's id, if any, is Base UI's own (the switch's `aria-labelledby` points at it), never the caller's.
        await expect(row).not.toHaveAttribute("id", "live-odds");
        await expect(row).toHaveClass("self-start");
        // `id` goes where Base UI's Switch puts it: on its form input, so `<label htmlFor>` and `getElementById` find the switch.
        await expect(canvasElement.ownerDocument.getElementById("live-odds")?.closest("label")).toBe(row);
        await userEvent.tab();
        await expect(toggle).toHaveFocus();
        await expect(canvas.getByText("focused: switch")).toBeVisible();
    },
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
