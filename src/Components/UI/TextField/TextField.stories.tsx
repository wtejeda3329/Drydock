import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, within} from 'storybook/test';
import {CalendarBlankIcon, EnvelopeIcon, MagnifyingGlassIcon} from '@phosphor-icons/react';
import {TextField} from './TextField';

const col = {display: "grid", gap: 24, justifyItems: "start"} as const;

const meta: Meta<typeof TextField> = {
    title: "Components/Universal/Text Fields/Text Field",
    component: TextField,
    args: {
        label: "Label",
        placeholder: "Placeholder",
        size: "md",
        helper: "",
        error: "",
        tooltip: "",
        disabled: false,
    },
    argTypes: {
        required: {control: "boolean"},
        size: {control: "select", options: ["sm", "md", "lg", "display"]},
        disabled: {control: "boolean"},
        invalid: {control: "boolean"},
        icon: {control: false},
        trailingIcon: {control: false},
        boxProps: {control: false},
        onValueChange: {control: false},
    },
    render: (args) => (
        <div style={{width: args.size === "display" ? 420 : 247}}>
            <TextField {...args} helper={args.helper || undefined} error={args.error || undefined} tooltip={args.tooltip || undefined} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof TextField>;

export const Playground: Story = {};

export const Sizes: Story = {
    render: (args) => (
        <div style={col}>
            {(["sm", "md", "lg", "display"] as const).map((size) => (
                <div key={size} style={{width: size === "display" ? 420 : 247}}>
                    <TextField {...args} size={size} label={size} />
                </div>
            ))}
        </div>
    ),
};

/** Rest · Hover · Active (focused) · Error · Disabled. Hover and Active are rendered statically here via `boxProps`. */
export const States: Story = {
    render: (args) => (
        <div style={{...col, gridTemplateColumns: "repeat(5, 247px)"}}>
            <TextField {...args} label="Rest" />
            <TextField {...args} label="Hover" boxProps={{"data-hover": ""} as never} />
            <TextField {...args} label="Active" boxProps={{"data-focused": ""} as never} />
            <TextField {...args} label="Error" error="This field must be filled out" />
            <TextField {...args} label="Disabled" disabled />
        </div>
    ),
};

export const WithValue: Story = {
    args: {defaultValue: "Value"},
};

export const Icons: Story = {
    render: (args) => (
        <div style={col}>
            <div style={{width: 247}}><TextField {...args} label="Leading" icon={MagnifyingGlassIcon} placeholder="Search" /></div>
            <div style={{width: 247}}><TextField {...args} label="Trailing" trailingIcon={CalendarBlankIcon} placeholder="Pick a date" /></div>
            <div style={{width: 247}}><TextField {...args} label="Both" icon={EnvelopeIcon} trailingIcon={CalendarBlankIcon} type="email" placeholder="you@example.com" /></div>
        </div>
    ),
};

/** `tooltip` adds an info icon beside the label; hover or focus it for the explanation. */
export const LabelTooltip: Story = {
    args: {tooltip: "We only use this to send your receipt."},
};

/** `helper` sits under the box; `error` replaces it and switches the field to its Error state. */
export const HelperAndError: Story = {
    render: (args) => (
        <div style={col}>
            <div style={{width: 247}}><TextField {...args} label="With helper" helper="Helper" /></div>
            <div style={{width: 247}}><TextField {...args} label="With error" defaultValue="Value" error="Error Reason" /></div>
        </div>
    ),
};

function ControlledExample() {
    const [value, setValue] = useState("");
    return (
        <div style={{...col, width: 247}}>
            <TextField label="Display name" placeholder="Type here" value={value} onValueChange={setValue} error={value.length > 12 ? "Keep it under 12 characters" : undefined} helper={`${value.length} / 12`} />
        </div>
    );
}

export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/* ── Full matrix ───────────────────────────────────────────────────────── */
const SIZES = ["sm", "md", "lg", "display"] as const;
const STATES = [
    {label: "Rest", props: {}},
    {label: "Hover", props: {boxProps: {"data-hover": ""}}},
    {label: "Active", props: {boxProps: {"data-focused": ""}}},
    {label: "Error", props: {error: "This field must be filled out"}},
    {label: "Disabled", props: {disabled: true}},
] as const;

/** The complete Figma set — 5 states × 4 sizes, empty and with a value. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {[false, true].map((filled) => (
                <section key={String(filled)}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>Value = {String(filled)}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, overflowX: "auto"}}>
                        <table style={{borderCollapse: "collapse"}}>
                            <thead>
                                <tr>
                                    <th><span className="sr-only">State</span></th>
                                    {SIZES.map((s) => (
                                        <th key={s} style={{padding: "8px 12px", textAlign: "left"}} className="body-sm-semibold text-text-secondary">{s}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {STATES.map((st) => (
                                    <tr key={st.label}>
                                        <td style={{padding: "8px 12px", verticalAlign: "top"}} className="body-sm text-text-tertiary">{st.label}</td>
                                        {SIZES.map((s) => (
                                            <td key={s} style={{padding: "8px 12px", verticalAlign: "top", width: s === "display" ? 420 : 247}}>
                                                <TextField size={s} label="Label" placeholder="Placeholder" defaultValue={filled ? "Value" : undefined} {...(st.props as object)} />
                                            </td>
                                        ))}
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

export const Multiline: Story = {
    parameters: {
        docs: {description: {story: "`multiline` swaps the input for a textarea that grows with its content — the whole value stays visible however many lines it takes. `rows` sets the starting height, `maxRows` caps it and the box scrolls past that."}},
    },
    render: () => (
        <div className="flex w-[420px] flex-col gap-xl">
            <TextField
                multiline
                label="Task title"
                placeholder="What needs doing?"
                defaultValue="A title long enough to wrap onto a second line, and then onto a third, without ever hiding any of itself."
            />
            <TextField multiline rows={3} label="Starts at three rows" placeholder="Details, links, context…" />
            {/* The icons centre on the FIRST line, not on the box. */}
            <TextField
                multiline
                rows={3}
                icon={EnvelopeIcon}
                trailingIcon={CalendarBlankIcon}
                label="With icons"
                defaultValue="The icons sit level with this first line however tall the box grows."
            />
            <TextField
                multiline
                maxRows={3}
                label="Capped at three rows"
                defaultValue={"One\nTwo\nThree\nFour — past the cap, so the box scrolls instead of growing."}
            />
        </div>
    ),
    // 2026-12-10: a field without `value` grew only when React re-rendered it, so typing into one left it a single
    // size, scrolling inside; and past `maxRows` its overflow was hidden, so the rest couldn't be scrolled to.
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const grows = canvas.getByLabelText("Starts at three rows") as HTMLTextAreaElement;
        const before = grows.getBoundingClientRect().height;
        await userEvent.type(grows, "One{Enter}Two{Enter}Three{Enter}Four{Enter}Five");
        await expect(grows.getBoundingClientRect().height).toBeGreaterThan(before + 10);
        await expect(grows.scrollHeight - grows.clientHeight).toBeLessThanOrEqual(1);
        const capped = canvas.getByLabelText("Capped at three rows") as HTMLTextAreaElement;
        await expect(getComputedStyle(capped).overflowY).toBe("auto");
        capped.scrollTop = capped.scrollHeight;
        await expect(capped.scrollTop).toBeGreaterThan(0);
    },
};
