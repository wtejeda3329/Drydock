import type {Meta, StoryObj} from "@storybook/react-vite";
import {ScrollFade} from "./ScrollFade";

const meta: Meta<typeof ScrollFade> = {
    title: "Components/Universal/Scroll Fade",
    component: ScrollFade,
    parameters: {layout: "centered"},
};
export default meta;

type Story = StoryObj<typeof ScrollFade>;

const ROWS = Array.from({length: 24}, (_, i) => `Row ${i + 1}`);

const List = ({count = ROWS.length}: {count?: number}) => (
    <ul className="flex flex-col gap-density-xs">
        {ROWS.slice(0, count).map((row) => (
            <li key={row} className="rounded-sm border border-stroke-subtle px-md py-density-sm body-sm text-text-primary">
                {row}
            </li>
        ))}
    </ul>
);

/** Scroll it: the top edge fades in once something is above, and the bottom edge fades out at the end. */
export const Playground: Story = {
    render: (args) => (
        <ScrollFade {...args} className="h-96 w-80 rounded-md bg-surface-elevation-1 px-md py-density-md">
            <List />
        </ScrollFade>
    ),
};

/** Content that fits: nothing is clipped, so neither edge fades. */
export const NothingClipped: Story = {
    render: (args) => (
        <ScrollFade {...args} className="h-96 w-80 rounded-md bg-surface-elevation-1 px-md py-density-md">
            <List count={4} />
        </ScrollFade>
    ),
};
