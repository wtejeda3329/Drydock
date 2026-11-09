import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor, within, fn} from 'storybook/test';
import {Dropdown, type DropdownSize} from '../Selections/Dropdown';
import {DatePicker} from './DatePicker';

const SIZES: DropdownSize[] = ["sm", "md", "lg", "xl", "display"];
const width = (size: DropdownSize | undefined) => (size === "display" ? 420 : 300);

const meta: Meta<typeof DatePicker> = {
    title: "Components/Universal/Text Fields/Date Picker",
    component: DatePicker,
    args: {
        label: "Due date",
        size: "lg",
        placeholder: "No date",
        clearable: true,
        disabled: false,
        generic: false,
        weekStartsOn: 1,
    },
    parameters: {
        a11y: {
            config: {
                // ★ Design decision (Tej, 2026-11-06): neighbouring-month days are `text-disabled`, which fails WCAG
                // contrast on purpose so the other months recede. Only those cells leave the contrast rule; every
                // other element on the page is still checked.
                rules: [{id: "color-contrast", selector: "*:not([data-outside])"}],
            },
        },
    },
    argTypes: {
        size: {control: "select", options: SIZES},
        weekStartsOn: {control: "inline-radio", options: [1, 0]},
        required: {control: "boolean"},
        invalid: {control: "boolean"},
        error: {control: "text"},
        helper: {control: "text"},
        min: {control: "text"},
        max: {control: "text"},
        icon: {control: false},
        format: {control: false},
        onValueChange: {control: false},
    },
    render: (args) => (
        <div style={{width: width(args.size)}}>
            <DatePicker {...args} helper={args.helper || undefined} error={args.error || undefined} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof DatePicker>;

export const Playground: Story = {
    args: {defaultValue: "2026-10-16"},
};

/** Every size on the control scale, each as tall as the Dropdown of the same size. */
export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24}}>
            {SIZES.map((size) => (
                <div key={size} style={{width: width(size)}}>
                    <DatePicker {...args} size={size} label={`Size ${size}`} defaultValue="2026-10-16" />
                </div>
            ))}
        </div>
    ),
};

/** One row, one size: a date beside the dropdowns of a form, level with them. */
export const InAFormRow: Story = {
    render: () => {
        const [due, setDue] = useState<string | null>("2026-10-16");
        return (
            <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, width: 640}}>
                <Dropdown size="lg" label="Column" defaultValue="pressing" options={[{value: "pressing", label: "Pressing"}, {value: "backlog", label: "Backlog"}]} />
                <Dropdown size="lg" label="Priority" defaultValue="high" options={[{value: "high", label: "High"}, {value: "low", label: "Low"}]} />
                <DatePicker size="lg" label="Due date" value={due} onValueChange={setDue} />
                <Dropdown size="lg" label="Effort" placeholder="No effort" options={[{value: "quick", label: "Quick"}, {value: "big", label: "Big"}]} />
            </div>
        );
    },
    play: async ({canvasElement}) => {
        const triggers = canvasElement.querySelectorAll("button[aria-haspopup], button[aria-expanded]");
        const heights = new Set([...triggers].map((t) => Math.round(t.getBoundingClientRect().height)));
        await expect(heights).toEqual(new Set([56]));
    },
};

export const States: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, width: 300}}>
            <DatePicker {...args} label="Empty" />
            <DatePicker {...args} label="Filled" defaultValue="2026-10-16" />
            <DatePicker {...args} label="With helper" helper="We'll remind you the day before." />
            <DatePicker {...args} label="Error" defaultValue="2026-09-01" error="Pick a day after today." />
            <DatePicker {...args} label="Disabled" defaultValue="2026-10-16" disabled />
        </div>
    ),
};

/** Neutral trigger, popup and selection for internal tools and text-heavy pages. */
export const Generic: Story = {
    args: {generic: true, defaultValue: "2026-10-16"},
};

/** Days outside `min` / `max` can't be picked, and the arrows stop at the range's months. */
export const Range: Story = {
    args: {label: "Delivery", min: "2026-11-03", max: "2026-12-12", defaultValue: "2026-11-10", helper: "We deliver from Nov 3 to Dec 12."},
};

/**
 * The WAI-ARIA date picker dialog pattern: the popup opens on the selected day, arrows move by day and week,
 * PageDown turns the month, Enter picks and closes, and focus returns to the trigger.
 */
export const Keyboard: Story = {
    args: {defaultValue: "2026-10-16", onValueChange: fn()},
    play: async ({canvasElement, args}) => {
        const canvas = within(canvasElement);
        const trigger = canvas.getByRole("button", {name: /Due date/});
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        const body = within(canvasElement.ownerDocument.body);
        const grid = await body.findByRole("grid");
        await waitFor(() => expect(canvasElement.ownerDocument.activeElement?.getAttribute("data-key")).toBe("2026-10-16"));
        await expect(grid.querySelector('[aria-selected="true"] button')?.getAttribute("data-key")).toBe("2026-10-16");
        await userEvent.keyboard("{ArrowRight}");
        await waitFor(() => expect(canvasElement.ownerDocument.activeElement?.getAttribute("data-key")).toBe("2026-10-17"));
        await userEvent.keyboard("{ArrowDown}");
        await waitFor(() => expect(canvasElement.ownerDocument.activeElement?.getAttribute("data-key")).toBe("2026-10-24"));
        await userEvent.keyboard("{PageDown}");
        await waitFor(() => expect(canvasElement.ownerDocument.activeElement?.getAttribute("data-key")).toBe("2026-11-24"));
        await expect(body.getByText("November 2026")).toBeVisible();
        await userEvent.keyboard("{Home}");
        await waitFor(() => expect(canvasElement.ownerDocument.activeElement?.getAttribute("data-key")).toBe("2026-11-23"));
        await userEvent.keyboard("{Enter}");
        await expect(args.onValueChange).toHaveBeenCalledWith("2026-11-23");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        await waitFor(() => expect(canvasElement.ownerDocument.activeElement).toBe(trigger));
        await expect(trigger).toHaveAccessibleName(/Nov 23, 2026/);
        // Escape closes without picking.
        await userEvent.keyboard("{Enter}");
        await body.findByRole("grid");
        await userEvent.keyboard("{ArrowLeft}{Escape}");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    },
};

/** The × clears the date without opening the popup. */
export const Clear: Story = {
    args: {defaultValue: "2026-10-16", onValueChange: fn()},
    play: async ({canvasElement, args}) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole("button", {name: "Clear Date"}));
        await expect(args.onValueChange).toHaveBeenCalledWith(null);
        await expect(canvas.getByRole("button", {name: /Due date/})).toHaveAttribute("aria-expanded", "false");
        await expect(canvas.queryByRole("button", {name: "Clear Date"})).toBeNull();
    },
};

/** Open, for the popup's look (month arrows are tertiary circle Icon Buttons on the control scale). */
export const Open: Story = {
    args: {defaultValue: "2026-10-16", defaultOpen: true},
    render: (args) => (
        <div style={{width: 300, height: 460}}>
            <DatePicker {...args} />
        </div>
    ),
};
