import type {Meta, StoryObj} from '@storybook/react-vite';
import {Fragment, useState} from 'react';
import {expect, userEvent, within} from 'storybook/test';
import {Slider, sliderThumbStyles} from './Slider';

const meta: Meta<typeof Slider> = {
    title: "Components/Universal/Slider",
    component: Slider,
    args: {label: "Volume", defaultValue: 40, size: "md", generic: false, disabled: false},
    argTypes: {
        size: {control: "inline-radio", options: ["md", "lg"]},
        generic: {control: "boolean"},
        disabled: {control: "boolean"},
        label: {control: "text"},
    },
    decorators: [(Story) => <div style={{width: 320}}><Story /></div>],
};

export default meta;

type Story = StoryObj<typeof Slider>;

/** One value on a track. Drag the thumb, press the track, or use the arrow keys. */
export const Playground: Story = {};

/** Two thumbs pick a range. Each thumb has its own name, and the value reads as money. */
export const Range: Story = {
    args: {
        label: "Price per night",
        defaultValue: [120, 340],
        min: 0,
        max: 500,
        step: 10,
        format: {style: "currency", currency: "USD", maximumFractionDigits: 0},
        thumbLabels: ["Minimum price", "Maximum price"],
    },
};

/** Steps of 25, written as a percentage of 1. */
export const Steps: Story = {
    args: {label: "Opacity", defaultValue: 0.75, min: 0, max: 1, step: 0.25, largeStep: 0.25, format: {style: "percent"}},
};

/** The value in the app's hands, saved once when the thumb is let go. */
export const Controlled: Story = {
    render: function Render(args) {
        const [value, setValue] = useState(60);
        const [saved, setSaved] = useState(60);
        return (
            <div style={{display: "grid", gap: 12}}>
                <Slider {...args} label="Brightness" value={value} onValueChange={(next) => setValue(next as number)} onValueCommitted={(next) => setSaved(next as number)} />
                <span className="body-sm text-text-secondary">Saved: {saved}</span>
            </div>
        );
    },
};

/** No visible label: the thumb is named by `aria-label`. */
export const Unlabelled: Story = {
    args: {label: undefined, "aria-label": "Zoom", defaultValue: 50},
};

export const Generic: Story = {args: {generic: true}};

/** Code-first: until Slider has a Figma set, this is its reference. */
export const Matrix: Story = {
    decorators: [(Story) => <Story />],
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "auto repeat(2, 280px)", gap: 32, alignItems: "center"}}>
            <span />
            <span className="body-xs text-text-tertiary">Tinted</span>
            <span className="body-xs text-text-tertiary">Generic</span>
            {(["md", "lg"] as const).map((size) => (
                <Fragment key={size}>
                    {([["at the start", 0], ["40", 40], ["at the end", 100], ["range", [20, 70]]] as const).map(([name, value]) => (
                        <Fragment key={name}>
                            <span className="body-xs text-text-tertiary">{size} · {name}</span>
                            {[false, true].map((generic) => (
                                <Slider key={String(generic)} size={size} generic={generic} label="Label" defaultValue={value as number | number[]} thumbLabels={Array.isArray(value) ? ["From", "To"] : undefined} />
                            ))}
                        </Fragment>
                    ))}
                    <span className="body-xs text-text-tertiary">{size} · invalid</span>
                    {[false, true].map((generic) => (
                        <Slider key={String(generic)} size={size} generic={generic} label="Label" defaultValue={40} invalid />
                    ))}
                    <span className="body-xs text-text-tertiary">{size} · disabled</span>
                    {[false, true].map((generic) => (
                        <Slider key={String(generic)} size={size} generic={generic} label="Label" defaultValue={40} disabled />
                    ))}
                    <span className="body-xs text-text-tertiary">{size} · thumb at rest, hover, held</span>
                    {[false, true].map((generic) => (
                        <div key={String(generic)} aria-hidden className="flex items-center gap-2xl">
                            {[{}, {"data-hover": ""}, {"data-pressing": ""}].map((state, index) => (
                                <span key={index} {...state} className={sliderThumbStyles({size, generic})} />
                            ))}
                        </div>
                    ))}
                </Fragment>
            ))}
        </div>
    ),
};

/** The keys: an arrow steps by `step`, Shift + arrow by `largeStep`, Home and End go to the ends. */
export const Keyboard: Story = {
    args: {label: "Volume", defaultValue: 40},
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        // Base UI draws the thumbs' inputs a moment after the first render: wait for them.
        const thumb = await canvas.findByRole("slider", {name: "Volume"});
        await userEvent.click(thumb);
        thumb.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(thumb).toHaveAttribute("aria-valuenow", "41");
        await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
        await expect(thumb).toHaveAttribute("aria-valuenow", "51");
        await userEvent.keyboard("{End}");
        await expect(thumb).toHaveAttribute("aria-valuenow", "100");
        await userEvent.keyboard("{Home}");
        await expect(thumb).toHaveAttribute("aria-valuenow", "0");
    },
};

/** A range's thumbs are named apart, and each says its own value. */
export const RangeNames: Story = {
    ...Range,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const low = await canvas.findByRole("slider", {name: "Minimum price"});
        const high = await canvas.findByRole("slider", {name: "Maximum price"});
        await expect(low).toHaveAttribute("aria-valuenow", "120");
        await expect(high).toHaveAttribute("aria-valuenow", "340");
        await expect(low.getAttribute("aria-valuetext")).toContain("$120");
    },
};
