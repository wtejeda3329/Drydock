import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor, within} from 'storybook/test';
import {Modal} from '../Modal/Modal';
import {SearchBar} from './SearchBar';

const col = {display: "grid", gap: 24, width: 400} as const;
// A search bar is a `search` landmark, and a page has one of them. Wherever a story shows several, `aria-label` names
// each after what it demonstrates so the landmarks stay distinguishable (axe landmark-unique).
const SIZE_LABEL = {sm: "Small", md: "Medium", lg: "Large"} as const;

const meta: Meta<typeof SearchBar> = {
    title: "Components/Universal/Search Bar",
    component: SearchBar,
    args: {
        size: "md",
        placeholder: "Search markets...",
        shortcut: "⌘K",
        clearable: true,
        disabled: false,
    },
    argTypes: {
        size: {control: "select", options: ["sm", "md", "lg"]},
        generic: {control: "boolean"},
        shortcut: {control: "text"},
        clearable: {control: "boolean"},
        disabled: {control: "boolean"},
        rootProps: {control: false},
        onValueChange: {control: false},
        onSubmit: {control: false},
        onClear: {control: false},
    },
    render: (args) => (
        <div style={{width: 400}}>
            <SearchBar {...args} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof SearchBar>;

export const Playground: Story = {};

/** `generic`: the neutral bar for internal tools and text-heavy pages. Empty, and filled. */
export const Generic: Story = {
    render: (args) => (
        <div style={col}>
            <SearchBar {...args} generic placeholder="Search help…" aria-label="Generic, empty" />
            <SearchBar {...args} generic defaultValue="tailscale" shortcut={false} aria-label="Generic, filled" />
        </div>
    ),
};

export const Sizes: Story = {
    render: (args) => (
        <div style={col}>
            {(["sm", "md", "lg"] as const).map((size) => (
                <SearchBar key={size} {...args} size={size} bindShortcut={false} aria-label={`Search, ${SIZE_LABEL[size]}`} />
            ))}
        </div>
    ),
};

/** Default · Hover · Active · Filled. Hover and Active are rendered statically here via `rootProps`. */
export const States: Story = {
    render: (args) => (
        <div style={col}>
            <SearchBar {...args} bindShortcut={false} aria-label="Search, Default" />
            <SearchBar {...args} bindShortcut={false} aria-label="Search, Hover" rootProps={{"data-hover": ""} as never} />
            <SearchBar {...args} bindShortcut={false} aria-label="Search, Active" rootProps={{"data-focused": ""} as never} />
            <SearchBar {...args} bindShortcut={false} aria-label="Search, Filled" defaultValue="Chiefs" />
        </div>
    ),
};

/** Once there is a value the shortcut badge gives way to a clear button. Escape also clears. */
export const Filled: Story = {
    args: {defaultValue: "Chiefs"},
};

export const NoShortcut: Story = {
    args: {shortcut: false},
};

/** The badge is display only; pass the label that matches the platform. */
export const WindowsShortcut: Story = {
    args: {shortcut: "Ctrl K"},
};

function ControlledExample() {
    const [value, setValue] = useState("");
    const [submitted, setSubmitted] = useState<string | null>(null);
    return (
        <div style={col}>
            <SearchBar value={value} onValueChange={setValue} onSubmit={setSubmitted} placeholder="Search markets..." />
            <span className="body-sm text-text-secondary">value: {JSON.stringify(value)}{submitted !== null && ` · submitted: ${JSON.stringify(submitted)}`}</span>
            <span className="body-sm text-text-tertiary">Press ⌘K anywhere to focus · Enter submits · Escape clears</span>
        </div>
    );
}

/** `value` / `onValueChange` control the query; `onSubmit` fires on Enter. ⌘K focuses the bar. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/**
 * Inside a dialog, Escape on a filled bar clears the query and stops there: the dialog stays open. On an empty bar
 * Escape goes on as usual, and closes it.
 */
export const InADialog: Story = {
    name: "In a Dialog",
    render: () => (
        <Modal defaultOpen title="Find a Market" cancel={false}>
            <SearchBar defaultValue="Chiefs" shortcut={false} placeholder="Search markets..." />
        </Modal>
    ),
    play: async ({canvasElement}) => {
        const body = within(canvasElement.ownerDocument.body);
        const dialog = await body.findByRole("dialog");
        const input = within(dialog).getByRole("searchbox");
        await userEvent.click(input);
        await userEvent.keyboard("{Escape}");
        await expect(input).toHaveValue("");
        // The first Escape only cleared the bar.
        await new Promise((done) => setTimeout(done, 400));
        await expect(body.queryByRole("dialog")).not.toBeNull();
        await expect(canvasElement.ownerDocument.activeElement).toBe(input);
        // Empty, the bar lets Escape through to the dialog.
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
        // Gone, exit motion and all, before axe runs (Base UI's focus guards stay while it closes).
        await waitFor(() => expect(canvasElement.ownerDocument.querySelector("[data-base-ui-focus-guard]")).toBeNull());
    },
};

export const Disabled: Story = {
    args: {disabled: true},
    parameters: {
        // The only element axe flags here is the ⌘K badge, a decorative `<kbd aria-hidden="true">` inside a disabled
        // bar. It is already hidden from assistive tech and WCAG exempts disabled controls from contrast, so this is
        // an axe false positive rather than a defect (2026-09-14).
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
};

/** The complete Figma set — 4 states × 3 sizes. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {(["sm", "md", "lg"] as const).map((size) => (
                <section key={size}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "grid", gridTemplateColumns: "80px 400px", rowGap: 16, columnGap: 16, alignItems: "center"}}>
                        <span className="body-sm text-text-tertiary">Default</span><SearchBar size={size} placeholder="Search markets..." bindShortcut={false} aria-label={`Search, ${SIZE_LABEL[size]}, Default`} />
                        <span className="body-sm text-text-tertiary">Hover</span><SearchBar size={size} placeholder="Search markets..." bindShortcut={false} aria-label={`Search, ${SIZE_LABEL[size]}, Hover`} rootProps={{"data-hover": ""} as never} />
                        <span className="body-sm text-text-tertiary">Active</span><SearchBar size={size} placeholder="Search markets..." bindShortcut={false} aria-label={`Search, ${SIZE_LABEL[size]}, Active`} rootProps={{"data-focused": ""} as never} />
                        <span className="body-sm text-text-tertiary">Filled</span><SearchBar size={size} placeholder="Search markets..." bindShortcut={false} aria-label={`Search, ${SIZE_LABEL[size]}, Filled`} defaultValue="Chiefs" />
                    </div>
                </section>
            ))}
        </div>
    ),
};
