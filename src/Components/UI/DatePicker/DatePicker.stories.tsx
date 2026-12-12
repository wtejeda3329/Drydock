import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor, within, fn} from 'storybook/test';
import {Button} from '../Button/Button';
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

/**
 * Waits until a closed popup has gone, its exit motion over. Axe runs once a story's play ends, and while the popup is
 * still closing Base UI's focus guards (`aria-hidden` spans with `tabindex="0"`) are on the page: `aria-hidden-focus`.
 */
async function popupGone(canvasElement: HTMLElement) {
    await waitFor(() => expect(canvasElement.ownerDocument.querySelector("[data-base-ui-focus-guard]")).toBeNull());
}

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
        await popupGone(canvasElement);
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

/**
 * A greyed day from the month before or after picks THAT day. Pressing it focuses it before the click lands, and the
 * focus used to turn the grid to its month, so the click fell on whatever day took the same place there (Nov 30 in
 * December's first row picked Oct 26).
 */
export const NeighbouringMonthDay: Story = {
    name: "Neighbouring-Month Day",
    args: {defaultValue: "2026-12-15", weekStartsOn: 1, onValueChange: fn()},
    play: async ({canvasElement, args}) => {
        const canvas = within(canvasElement);
        const trigger = canvas.getByRole("button", {name: /Due date/});
        await userEvent.click(trigger);
        const body = within(canvasElement.ownerDocument.body);
        const grid = await body.findByRole("grid");
        await waitFor(() => expect(body.getByText("December 2026")).toBeVisible());
        // Monday first: December's first row opens on Monday, November 30, greyed.
        const outside = grid.querySelector<HTMLButtonElement>('[data-key="2026-11-30"]')!;
        await expect(outside).toHaveAttribute("data-outside");
        await userEvent.click(outside);
        await expect(args.onValueChange).toHaveBeenCalledTimes(1);
        await expect(args.onValueChange).toHaveBeenCalledWith("2026-11-30");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        await expect(trigger).toHaveAccessibleName(/Nov 30, 2026/);
        await popupGone(canvasElement);
    },
};

/**
 * A key that can't move (Home on the week's first day, End on its last, an arrow at `min` / `max`) leaves focus where
 * it is, and the month arrows keep it afterwards: the next arrow click turns the month, and focus stays on the arrow.
 */
export const KeyThatDoesNotMove: Story = {
    name: "Key That Doesn't Move",
    args: {defaultValue: "2026-10-12", weekStartsOn: 1},
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole("button", {name: /Due date/}));
        const body = within(canvasElement.ownerDocument.body);
        await body.findByRole("grid");
        const active = () => canvasElement.ownerDocument.activeElement;
        // Monday, October 12 is the week's first day: Home has nowhere to go.
        await waitFor(() => expect(active()?.getAttribute("data-key")).toBe("2026-10-12"));
        await userEvent.keyboard("{Home}");
        await expect(active()?.getAttribute("data-key")).toBe("2026-10-12");
        const next = body.getByRole("button", {name: "Next Month"});
        await userEvent.click(next);
        await waitFor(() => expect(body.getByText("November 2026")).toBeVisible());
        await expect(active()).toBe(next);
        await userEvent.keyboard("{Escape}");
        await popupGone(canvasElement);
    },
};

/**
 * At `min` or `max` the month arrow that would leave the range is disabled, and it keeps focus: it stays in the tab
 * order, announced as disabled, so focus never falls out of the open popup to the page.
 */
export const ArrowAtTheRangesEnd: Story = {
    name: "Arrow at the Range's End",
    args: {label: "Delivery", min: "2026-11-03", max: "2026-12-12", defaultValue: "2026-12-05"},
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole("button", {name: /Delivery/}));
        const body = within(canvasElement.ownerDocument.body);
        await body.findByRole("grid");
        const previous = body.getByRole("button", {name: "Previous Month"});
        await expect(previous).not.toHaveAttribute("aria-disabled", "true");
        await userEvent.click(previous);
        await waitFor(() => expect(body.getByText("November 2026")).toBeVisible());
        // November holds `min`: the arrow is disabled now, and focus is still on it.
        await waitFor(() => expect(previous).toHaveAttribute("aria-disabled", "true"));
        await expect(canvasElement.ownerDocument.activeElement).toBe(previous);
        // Disabled: a key on it does nothing.
        await userEvent.keyboard("{Enter}");
        await expect(body.getByText("November 2026")).toBeVisible();
        await userEvent.keyboard("{Escape}");
        await popupGone(canvasElement);
    },
};

function FormExample({required, disabled}: {required?: boolean; disabled?: boolean}) {
    const [posted, setPosted] = useState<string | null>(null);
    return (
        <form
            style={{display: "grid", gap: 16, width: 300}}
            onSubmit={(event) => {
                event.preventDefault();
                setPosted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
            }}
        >
            <DatePicker label="Due date" name="due" required={required} disabled={disabled} defaultValue={disabled ? "2026-10-16" : null} />
            <Button type="submit" hierarchy="secondary">Save</Button>
            <output className="body-sm text-text-secondary">{posted === null ? "Nothing posted" : `Posted ${posted}`}</output>
        </form>
    );
}

/**
 * `required` in a form: with no date the form won't submit, and focus goes to the trigger. The label's mark says it is
 * required (with "(required)" for screen readers); the trigger is a button, which takes no `aria-required`.
 */
export const RequiredInAForm: Story = {
    name: "Required, in a Form",
    render: () => <FormExample required />,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const trigger = canvas.getByRole("button", {name: /Due date/});
        await expect(trigger).not.toHaveAttribute("aria-required");
        const form = canvasElement.querySelector("form")!;
        await expect(form.checkValidity()).toBe(false);
        await userEvent.click(canvas.getByRole("button", {name: "Save"}));
        await expect(canvas.getByText("Nothing posted")).toBeVisible();
        await waitFor(() => expect(canvasElement.ownerDocument.activeElement).toBe(trigger));
        // Pick a day, and the form goes.
        await userEvent.keyboard("{Enter}");
        await within(canvasElement.ownerDocument.body).findByRole("grid");
        await waitFor(() => expect(canvasElement.ownerDocument.activeElement?.hasAttribute("data-key")).toBe(true));
        const day = canvasElement.ownerDocument.activeElement!.getAttribute("data-key")!;
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        await popupGone(canvasElement);
        await expect(form.checkValidity()).toBe(true);
        await userEvent.click(canvas.getByRole("button", {name: "Save"}));
        await expect(canvas.getByText(`Posted {"due":"${day}"}`)).toBeVisible();
    },
};

/** A disabled DatePicker posts nothing, as a disabled input doesn't. */
export const DisabledInAForm: Story = {
    name: "Disabled, in a Form",
    render: () => <FormExample disabled />,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const form = canvasElement.querySelector("form")!;
        await expect(new FormData(form).has("due")).toBe(false);
        form.requestSubmit();
        await expect(await canvas.findByText("Posted {}")).toBeVisible();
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
