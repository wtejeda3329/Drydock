import type {Meta, StoryObj} from '@storybook/react-vite';
import {Fragment, useEffect, useState} from 'react';
import {expect, within} from 'storybook/test';
import {ProgressBar} from './ProgressBar';

const meta: Meta<typeof ProgressBar> = {
    title: "Components/Universal/Loading/Progress Bar",
    component: ProgressBar,
    args: {label: "Uploading photos", value: 40, size: "md", generic: false},
    argTypes: {
        size: {control: "inline-radio", options: ["sm", "md", "lg"]},
        generic: {control: "boolean"},
        value: {control: {type: "range", min: 0, max: 100}},
        label: {control: "text"},
    },
    decorators: [(Story) => <div style={{width: 360}}><Story /></div>],
};

export default meta;

type Story = StoryObj<typeof ProgressBar>;

/** How far along a task is, with its label and its value. */
export const Playground: Story = {};

/** A task whose length isn't known yet: a bar sweeps along the track. With reduced motion it holds still. */
export const Indeterminate: Story = {
    args: {label: "Connecting to the router", value: null},
};

/** The value said as what it counts, not a percentage. */
export const CountingFiles: Story = {
    args: {
        label: "Importing files",
        value: 3,
        max: 12,
        format: {style: "decimal"},
        formatValue: (_formatted, value) => `${value} of 12`,
        getAriaValueText: (_formatted, value) => `${value} of 12 files`,
    },
};

/** It fills as the task runs. */
export const Running: Story = {
    render: function Render(args) {
        const [value, setValue] = useState(0);
        useEffect(() => {
            const timer = setInterval(() => setValue((now) => (now >= 100 ? 0 : now + 5)), 400);
            return () => clearInterval(timer);
        }, []);
        return <ProgressBar {...args} label="Exporting the brand" value={value} />;
    },
};

/** A bar with no label of its own is named by `aria-label`, here inside a file row. */
export const InARow: Story = {
    render: (args) => (
        <div className="flex flex-col gap-density-2xs">
            <div className="flex justify-between">
                <span className="body-sm-medium text-text-primary">handbook.pdf</span>
                <span className="body-sm text-text-secondary">2.4 of 6 MB</span>
            </div>
            <ProgressBar {...args} label={undefined} aria-label="Uploading handbook.pdf" value={40} size="sm" />
        </div>
    ),
};

export const Generic: Story = {args: {generic: true}};

/** Code-first: until Progress Bar has a Figma set, this is its reference. */
export const Matrix: Story = {
    decorators: [(Story) => <Story />],
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "auto repeat(2, 280px)", gap: 32, alignItems: "center"}}>
            <span />
            <span className="body-xs text-text-tertiary">Tinted</span>
            <span className="body-xs text-text-tertiary">Generic</span>
            {(["sm", "md", "lg"] as const).map((size) => (
                <Fragment key={size}>
                    {([0, 40, 100, null] as const).map((value) => (
                        <Fragment key={String(value)}>
                            <span className="body-xs text-text-tertiary">{size} · {value === null ? "indeterminate" : value}</span>
                            {[false, true].map((generic) => (
                                <ProgressBar key={String(generic)} size={size} generic={generic} label="Label" value={value} />
                            ))}
                        </Fragment>
                    ))}
                </Fragment>
            ))}
        </div>
    ),
};

/** What assistive tech reads: a progress bar with its value, and none while indeterminate. */
export const Semantics: Story = {
    render: () => (
        <div className="flex flex-col gap-density-md">
            <ProgressBar label="Uploading photos" value={40} />
            <ProgressBar label="Connecting to the router" value={null} />
        </div>
    ),
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const known = canvas.getByRole("progressbar", {name: "Uploading photos"});
        await expect(known).toHaveAttribute("aria-valuenow", "40");
        await expect(known).toHaveAttribute("aria-valuetext", "40%");
        const unknown = canvas.getByRole("progressbar", {name: "Connecting to the router"});
        await expect(unknown).not.toHaveAttribute("aria-valuenow");
    },
};
