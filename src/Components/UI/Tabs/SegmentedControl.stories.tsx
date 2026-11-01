import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {NumberSquareOneIcon, NumberSquareThreeIcon, NumberSquareTwoIcon} from '@phosphor-icons/react';
import {SegmentedControl} from './SegmentedControl';
import {TabPanel, Tabs, type TabValue} from './Tabs';
import {ToolTab} from './ToolTab';

const SEGMENTS = [
    ["one", "Tab Item", NumberSquareOneIcon],
    ["two", "Tab Item", NumberSquareTwoIcon],
    ["three", "Tab Item", NumberSquareThreeIcon],
] as const;

const meta: Meta<typeof SegmentedControl> = {
    title: "Components/Universal/Tabs/SegmentedControl",
    component: SegmentedControl,
    parameters: {
        // A segment at rest paints its icon and label in surface-transparent-primary-action-50 (Figma). Against the
        // dark ground that measures 3.88:1, under the 4.5:1 axe wants — a design decision flagged to Tej 2026-09-14,
        // not a bug to patch in a story. Hover and active lift the ink to primary-contrast and clear the bar. Every
        // story in this file shows at least one segment at rest, so the exception belongs on the meta.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    args: {
        size: "md",
        defaultValue: "one",
        activateOnFocus: true,
        elevated: true,
        tint: "base",
    },
    argTypes: {
        size: {control: "select", options: ["lg", "md", "sm"]},
        activateOnFocus: {control: "boolean"},
        elevated: {control: "boolean"},
        tint: {control: "inline-radio", options: ["base", "neutral"]},
        generic: {control: "boolean"},
        value: {control: false},
        onValueChange: {control: false},
    },
    render: (args) => (
        <div style={{width: 726}}>
            <SegmentedControl {...args}>
                {SEGMENTS.map(([value, label, Icon]) => (
                    <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                ))}
            </SegmentedControl>
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof SegmentedControl>;

export const Playground: Story = {};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, width: 726}}>
            {(["sm", "md", "lg"] as const).map((size) => (
                <SegmentedControl key={size} {...args} size={size}>
                    {SEGMENTS.map(([value, label, Icon]) => (
                        <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                    ))}
                </SegmentedControl>
            ))}
        </div>
    ),
};

/** Labels only — segments still share the width equally. */
export const LabelsOnly: Story = {
    render: (args) => (
        <div style={{width: 480}}>
            <SegmentedControl {...args}>
                <ToolTab value="day">Day</ToolTab>
                <ToolTab value="week">Week</ToolTab>
                <ToolTab value="month">Month</ToolTab>
                <ToolTab value="year">Year</ToolTab>
            </SegmentedControl>
        </div>
    ),
};

/** Inside `<Tabs>` the control drives `TabPanel`s. */
export const WithPanels: Story = {
    render: (args) => (
        <Tabs defaultValue="one" style={{display: "grid", gap: 24, width: 726}}>
            <SegmentedControl {...args} defaultValue={undefined}>
                {SEGMENTS.map(([value, label, Icon]) => (
                    <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                ))}
            </SegmentedControl>
            {SEGMENTS.map(([value], i) => (
                <TabPanel key={value} value={value} className="body-xl text-text-secondary">
                    Panel {i + 1} — arrow keys switch segments immediately.
                </TabPanel>
            ))}
        </Tabs>
    ),
};

function ControlledExample() {
    const [value, setValue] = useState<TabValue>("week");
    return (
        <div style={{display: "grid", gap: 12, width: 480}}>
            <SegmentedControl size="sm" value={value} onValueChange={setValue}>
                <ToolTab value="day">Day</ToolTab>
                <ToolTab value="week">Week</ToolTab>
                <ToolTab value="month">Month</ToolTab>
            </SegmentedControl>
            <span className="body-lg text-text-secondary">value: {String(value)}</span>
        </div>
    );
}

/** As a value picker with no panels — `value` / `onValueChange`. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** `elevated={false}` drops the mist shadow for a control that sits on a plain surface. */
export const Flat: Story = {
    args: {elevated: false},
};

/**
 * `tint="neutral"` on a tinted page — here the CombJelly portal's ground (`surface-elevation-1` under a 10 %
 * `secondary-action` layer), base track above, neutral below. On a page like this the base track is a hole;
 * the neutral one takes on the page.
 */
export const NeutralTint: Story = {
    render: (args) => (
        <div className="bg-surface-elevation-1" style={{width: 774}}>
            <div className="bg-surface-transparent-secondary-action-10" style={{display: "grid", gap: 24, padding: 24}}>
                {(["base", "neutral"] as const).map((tint) => (
                    <div key={tint} style={{display: "grid", gap: 8}}>
                        <span className="body-lg text-text-secondary">tint="{tint}"</span>
                        <SegmentedControl {...args} tint={tint} aria-label={`${tint} track`}>
                            {SEGMENTS.map(([value, label, Icon]) => (
                                <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                            ))}
                        </SegmentedControl>
                    </div>
                ))}
            </div>
        </div>
    ),
};

/** `generic` with `tint="neutral"`: the neutral pill and ink, for an internal tool on a tinted page (CombJelly Fleet). */
export const Generic: Story = {
    render: (args) => (
        <div className="bg-surface-elevation-1" style={{width: 774}}>
            <div className="bg-surface-transparent-secondary-action-10" style={{display: "grid", gap: 24, padding: 24}}>
                <SegmentedControl {...args} tint="neutral" generic aria-label="Generic">
                    {SEGMENTS.map(([value, label, Icon]) => (
                        <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                    ))}
                </SegmentedControl>
            </div>
        </div>
    ),
};

export const DisabledSegment: Story = {
    render: (args) => (
        <div style={{width: 726}}>
            <SegmentedControl {...args}>
                {SEGMENTS.map(([value, label, Icon], i) => (
                    <ToolTab key={value} value={value} icon={Icon} disabled={i === 1}>{label}</ToolTab>
                ))}
            </SegmentedControl>
        </div>
    ),
};

/** The Figma frames: Small / Medium / Large at 726px. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {(["sm", "md", "lg"] as const).map((size) => (
                <section key={size}>
                    <h2 className="header-sm-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, width: 758}}>
                        <SegmentedControl size={size} defaultValue="one">
                            {SEGMENTS.map(([value, label, Icon]) => (
                                <ToolTab key={value} value={value} icon={Icon}>{label}</ToolTab>
                            ))}
                        </SegmentedControl>
                    </div>
                </section>
            ))}
        </div>
    ),
};
