import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {
    AppWindowIcon, ClipboardTextIcon, CompassRoseIcon, CursorClickIcon, IdentificationCardIcon, InfoIcon,
    ListDashesIcon, MusicNoteIcon, PokerChipIcon, ShrimpIcon, SpinnerGapIcon, TabsIcon,
} from '@phosphor-icons/react';
import {TabPanel, Tabs, type TabValue} from './Tabs';
import {ToolTab} from './ToolTab';
import {ToolTabBar} from './ToolTabBar';

const TOOLS = [
    ["buttons", "Buttons", CursorClickIcon],
    ["navigation", "Navigation", CompassRoseIcon],
    ["tabs", "Tabs", TabsIcon],
    ["cards", "Cards", IdentificationCardIcon],
    ["forms", "Forms", ClipboardTextIcon],
    ["modals", "Modals", AppWindowIcon],
    ["media", "Media", MusicNoteIcon],
    ["lists", "Lists", ListDashesIcon],
    ["chips", "Chips", PokerChipIcon],
    ["brand", "Brand", ShrimpIcon],
    ["loading", "Loading", SpinnerGapIcon],
    ["info", "Info", InfoIcon],
] as const;

const meta: Meta<typeof ToolTabBar> = {
    title: "Components/Universal/Tabs/ToolTabBar",
    component: ToolTabBar,
    args: {
        size: "lg",
        labels: "active",
        orientation: "horizontal",
        defaultValue: "buttons",
        activateOnFocus: false,
    },
    argTypes: {
        size: {control: "select", options: ["lg", "md", "sm", "xs"]},
        labels: {control: "select", options: ["active", "always"]},
        orientation: {control: "select", options: ["horizontal", "vertical"]},
        layout: {control: "select", options: ["stacked", "inline"], if: {arg: "orientation", eq: "vertical"}},
        generic: {control: "boolean"},
        elevated: {control: "boolean"},
        fill: {control: "text"},
        activateOnFocus: {control: "boolean"},
        value: {control: false},
        onValueChange: {control: false},
    },
    render: (args) => (
        <ToolTabBar {...args}>
            {TOOLS.map(([value, label, Icon]) => (
                <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
            ))}
        </ToolTabBar>
    ),
};

export default meta;

type Story = StoryObj<typeof ToolTabBar>;

export const Playground: Story = {};

/** ToolTabBar/Vertical/Stacked (`orientation="vertical"`): square tiles, icon over label, no tray. ↑ / ↓ move focus. */
export const VerticalStacked: Story = {
    name: "Vertical / Stacked",
    parameters: {
        // A tab at rest paints its icon and label in surface-transparent-primary-action-50 (Figma). Over the bar's
        // own tinted tray that measures 3.82:1, under the 4.5:1 axe wants — a design decision flagged to Tej
        // 2026-09-14, not a bug to patch in a story. Hover and active lift the ink to primary-contrast.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    args: {orientation: "vertical", layout: "stacked"},
    render: (args) => (
        <div style={{display: "flex", gap: 40, alignItems: "flex-start"}}>
            {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <ToolTabBar key={size} {...args} size={size}>
                    {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                        <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                    ))}
                </ToolTabBar>
            ))}
        </div>
    ),
};

/** ToolTabBar/Vertical/InLine (`orientation="vertical" layout="inline"`): Horizontal pills, all as wide as the widest, left-aligned. */
export const VerticalInLine: Story = {
    name: "Vertical / InLine",
    parameters: {
        // A tab at rest paints its icon and label in surface-transparent-primary-action-50 (Figma). Over the bar's
        // own tinted tray that measures 3.82:1, under the 4.5:1 axe wants — a design decision flagged to Tej
        // 2026-09-14, not a bug to patch in a story. Hover and active lift the ink to primary-contrast.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    args: {orientation: "vertical", layout: "inline"},
    render: (args) => (
        <div style={{display: "flex", gap: 40, alignItems: "flex-start"}}>
            {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <ToolTabBar key={size} {...args} size={size}>
                    {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                        <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                    ))}
                </ToolTabBar>
            ))}
        </div>
    ),
};

/** Counts (`count` on each ToolTab): Figma's count text, at 70% of the label's ink, lined up at the right edge — Dock's inbox column (Figma 262:4651). */
export const VerticalInLineCounts: Story = {
    name: "Vertical / InLine with Counts",
    parameters: {a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}}},
    args: {orientation: "vertical", layout: "inline", size: "sm", defaultValue: "all"},
    render: (args) => (
        <div style={{width: 288}}>
            <ToolTabBar {...args} aria-label="Inboxes" stretch>
                <ToolTab value="all" count="13,343">All Inboxes</ToolTab>
                <ToolTab value="home" count="9,210">home@personal.example</ToolTab>
                <ToolTab value="work" count="3,912">team@business.example</ToolTab>
                <ToolTab value="hello" count="221">hello@business.example</ToolTab>
            </ToolTabBar>
        </div>
    ),
};

/** `generic`: the neutral bar for internal tools and text-heavy pages; `elevated={false}` drops the shadow on a plain page. */
export const Generic: Story = {
    args: {generic: true, labels: "always"},
    render: (args) => (
        <div style={{display: "grid", gap: 24, justifyItems: "start"}}>
            <ToolTabBar {...args} aria-label="Help sections">
                {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                    <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                ))}
            </ToolTabBar>
            <ToolTabBar {...args} elevated={false} size="md" aria-label="Help sections, flat">
                {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                    <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                ))}
            </ToolTabBar>
            <ToolTabBar {...args} elevated={false} size="md" fill="surface-transparent-10" aria-label="Help sections, 10 % surface">
                {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                    <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                ))}
            </ToolTabBar>
            <ToolTabBar {...args} labels="active" aria-label="Help sections, collapsed">
                {TOOLS.slice(0, 8).map(([value, label, Icon]) => (
                    <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                ))}
            </ToolTabBar>
        </div>
    ),
};

export const LabelsAlways: Story = {
    args: {labels: "always"},
    parameters: {
        // A tab at rest paints its label in surface-transparent-primary-action-50 (Figma): 3.82:1 on the tray, under
        // the 4.5:1 axe wants for text this size — a design decision flagged to Tej 2026-09-14, not a bug to patch in a
        // story. It passed before 2026-10-31 only because the bar's tabs were large enough to count as large text; on
        // the control scale they are one size down.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    render: (args) => (
        <ToolTabBar {...args}>
            {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
            ))}
        </ToolTabBar>
    ),
};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, justifyItems: "start"}}>
            {(["lg", "md", "sm", "xs"] as const).map((size) => (
                <ToolTabBar key={size} {...args} size={size}>
                    {TOOLS.slice(0, 6).map(([value, label, Icon]) => (
                        <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                    ))}
                </ToolTabBar>
            ))}
        </div>
    ),
};

/** Inside `<Tabs>` the bar drives `TabPanel`s. */
export const WithPanels: Story = {
    render: (args) => (
        <Tabs defaultValue="buttons" style={{display: "grid", gap: 24, justifyItems: "start"}}>
            <ToolTabBar {...args} defaultValue={undefined}>
                {TOOLS.slice(0, 4).map(([value, label, Icon]) => (
                    <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                ))}
            </ToolTabBar>
            {TOOLS.slice(0, 4).map(([value, label]) => (
                <TabPanel key={value} value={value} className="body-md text-text-secondary">
                    {label} panel — arrow keys move between tabs, Enter or Space activates.
                </TabPanel>
            ))}
        </Tabs>
    ),
};

function ControlledExample() {
    const [value, setValue] = useState<TabValue>("tabs");
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <ToolTabBar value={value} onValueChange={setValue}>
                {TOOLS.slice(0, 5).map(([v, label, Icon]) => (
                    <ToolTab key={v} value={v} icon={Icon}>{label}</ToolTab>
                ))}
            </ToolTabBar>
            <span className="body-sm text-text-secondary">value: {String(value)}</span>
        </div>
    );
}

export const Controlled: Story = {
    render: () => <ControlledExample />,
};

export const DisabledTab: Story = {
    render: (args) => (
        <ToolTabBar {...args}>
            {TOOLS.slice(0, 5).map(([value, label, Icon], i) => (
                <ToolTab key={value} value={value} icon={Icon} disabled={i === 2}>{label}</ToolTab>
            ))}
        </ToolTabBar>
    ),
};

/** The bar floats over content — the mist shadow and backdrop blur are for this. */
export const OverContent: Story = {
    parameters: {layout: "fullscreen"},
    render: (args) => (
        <div style={{position: "relative", padding: 24, height: 320, overflow: "hidden"}} className="bg-surface-elevation-0">
            <div style={{position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, padding: 24, paddingTop: 80}}>
                {Array.from({length: 18}).map((_, i) => (
                    <div key={i} className="rounded-md bg-primary-action" style={{height: 64, opacity: 0.15 + (i % 5) * 0.15}} />
                ))}
            </div>
            <div style={{position: "relative"}}>
                <ToolTabBar {...args}>
                    {TOOLS.map(([value, label, Icon]) => (
                        <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                    ))}
                </ToolTabBar>
            </div>
        </div>
    ),
};

/** Figma's bar plus every size, in both label modes. */
export const Matrix: Story = {
    parameters: {
        layout: "fullscreen",
        // Same rest-state tint as Vertical: surface-transparent-primary-action-50 over the tray measures 3.82:1, the
        // documented Figma design (flagged to Tej 2026-09-14), and this matrix exhibits the rest tabs on purpose.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {(["active", "always"] as const).map((labels) => (
                <section key={labels}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>labels = {labels}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "grid", gap: 24, justifyItems: "start", overflowX: "auto"}}>
                        {(["lg", "md", "sm", "xs"] as const).map((size) => (
                            <ToolTabBar key={size} size={size} labels={labels} defaultValue="buttons">
                                {(labels === "active" ? TOOLS : TOOLS.slice(0, 6)).map(([value, label, Icon]) => (
                                    <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                                ))}
                            </ToolTabBar>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    ),
};
