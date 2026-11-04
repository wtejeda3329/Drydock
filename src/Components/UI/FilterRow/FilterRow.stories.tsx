import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Chip} from '../Chip/Chip';
import {FilterRow} from './FilterRow';

const FILTERS = ["Tooltips", "Buttons", "Chips", "Tabs", "Cards", "Modals"];

const meta: Meta<typeof FilterRow> = {
    title: "Components/Universal/Chip & Filter Row/Filter Row",
    component: FilterRow,
    args: {
        size: "md",
        selection: "multiple",
        defaultValue: ["Tooltips"],
        dismissible: true,
        elevated: true,
        disabled: false,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["lg", "md", "sm", "xs"],
        },
        selection: {
            control: "select",
            options: ["multiple", "single"],
        },
        dismissible: {control: "boolean"},
        elevated: {control: "boolean"},
        disabled: {control: "boolean"},
        value: {control: false},
        onValueChange: {control: false},
    },
    render: (args) => (
        <FilterRow {...args}>
            {FILTERS.map((f) => (
                <Chip key={f} value={f}>{f}</Chip>
            ))}
        </FilterRow>
    ),
};

export default meta;

type Story = StoryObj<typeof FilterRow>;

export const Playground: Story = {};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, justifyItems: "start"}}>
            {(["lg", "md", "sm", "xs"] as const).map((size) => (
                <FilterRow key={size} {...args} size={size}>
                    {FILTERS.map((f) => (
                        <Chip key={f} value={f}>{f}</Chip>
                    ))}
                </FilterRow>
            ))}
        </div>
    ),
};

/** `selection="single"` makes the row behave like a radio group — picking a chip clears the others. */
export const SingleSelection: Story = {
    args: {selection: "single"},
};

/** With `selection="multiple"` (the default) any number of chips can be selected. */
export const MultipleSelection: Story = {
    args: {defaultValue: ["Tooltips", "Chips", "Cards"]},
};

function ControlledExample() {
    const [value, setValue] = useState<string[]>(["Buttons"]);
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <FilterRow value={value} onValueChange={setValue}>
                {FILTERS.map((f) => (
                    <Chip key={f} value={f}>{f}</Chip>
                ))}
            </FilterRow>
            <span className="body-sm text-text-secondary">value: {JSON.stringify(value)}</span>
        </div>
    );
}

/** Drive the row from state with `value` / `onValueChange` (always a `string[]`, even for single selection). */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** Without `elevated` the chips lose the mist shadow and blur — use this when the row sits on a plain surface. */
export const Flat: Story = {
    args: {elevated: false},
};

export const Disabled: Story = {
    args: {disabled: true},
};

/** The row floating over content is what the mist shadow + backdrop blur are for. */
export const OverContent: Story = {
    parameters: {layout: "fullscreen"},
    render: (args) => (
        <div style={{position: "relative", padding: 24, height: 320, overflow: "hidden"}} className="bg-surface-elevation-0">
            <div style={{position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, padding: 24, paddingTop: 96}}>
                {Array.from({length: 18}).map((_, i) => (
                    <div key={i} className="rounded-md bg-primary-action" style={{height: 64, opacity: 0.15 + (i % 5) * 0.15}} />
                ))}
            </div>
            <div style={{position: "relative"}}>
                <FilterRow {...args}>
                    {FILTERS.map((f) => (
                        <Chip key={f} value={f}>{f}</Chip>
                    ))}
                </FilterRow>
            </div>
        </div>
    ),
};

/** The complete Figma set — Xs / Small / Medium / Large rows, selected chip first, as in the Figma frames. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <section key={size}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, overflowX: "auto"}}>
                        <FilterRow size={size} defaultValue={["Tooltips"]}>
                            {FILTERS.map((f) => (
                                <Chip key={f} value={f}>{f}</Chip>
                            ))}
                        </FilterRow>
                    </div>
                </section>
            ))}
        </div>
    ),
};
