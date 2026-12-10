import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, within} from 'storybook/test';
import {Checkbox, Radio} from './Checkbox';
import {RadioGroup} from '@base-ui/react/radio-group';

const meta: Meta<typeof Checkbox> = {
    title: "Components/Universal/Selections/Checkbox",
    component: Checkbox,
    args: {children: "I accept the Terms and Conditions", size: "md"},
    argTypes: {
        size: {control: "select", options: ["sm", "md", "lg", "display"]},
        disabled: {control: "boolean"},
    },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

/**
 * A standalone checkbox and its label.
 *
 * ⚠️ It is NOT a `MenuItem`, and the difference is why it exists. A MenuItem
 * is a full-bleed ROW — it fills its container, carries a hover wash and a
 * selected wash, and rounds to a pill. Right inside a menu, where the row is
 * the hit target and the wash is the highlight; wrong on a form, where a
 * checkbox sitting in a tinted pill reads as a selected menu option rather
 * than a box somebody ticked (Tej, 2026-09-24).
 *
 * Same mark, none of the row: it hugs its content, the label is the hit
 * target, and hover only moves the ink.
 */
export const Playground: Story = {
    render: (args) => {
        const Demo = () => {
            const [on, setOn] = useState(false)
            return <Checkbox {...args} checked={on} onCheckedChange={setOn} />
        }
        return <Demo />
    },
};

/** A gate in a form: the thing somebody must tick before the button means anything. */
export const InAForm: Story = {
    render: () => {
        const Demo = () => {
            const [terms, setTerms] = useState(false)
            const [mail, setMail] = useState(false)
            return (
                <div className="flex flex-col gap-2xs" style={{maxWidth: 520}}>
                    <Checkbox checked={terms} onCheckedChange={setTerms} size="md">
                        I accept the Terms and Conditions, including that the routers are rented.
                    </Checkbox>
                    <Checkbox checked={mail} onCheckedChange={setMail} size="md">
                        Tell me when new cities open. Optional, and one click to stop.
                    </Checkbox>
                </div>
            )
        }
        return <Demo />
    },
};

/**
 * `Radio` is the same mark, one of many.
 *
 * ⚠️ It MUST sit inside a Base UI `RadioGroup` (or a `MenuItemGroup` for the
 * menu-row version). A lone radio is a checkbox that cannot be unchecked —
 * which is a control with no way back, not a choice.
 */
export const Radios: StoryObj<typeof Radio> = {
    render: () => {
        const [picked, setPicked] = useState("quarterly")
        return (
            <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
                <RadioGroup
                    value={picked}
                    onValueChange={(next) => setPicked(String(next))}
                    style={{display: "grid", gap: 12, justifyItems: "start"}}
                >
                    <Radio value="quarterly">Billed quarterly</Radio>
                    <Radio value="annually">Billed annually</Radio>
                    <Radio value="never" disabled>
                        Never (disabled)
                    </Radio>
                </RadioGroup>
                <span className="body-sm text-text-secondary">picked: {picked}</span>
            </div>
        )
    },
}


/**
 * `indeterminate`: some of what this box stands for is ticked, some isn't (a "select all" over a partly picked list).
 * It draws a filled minus-square and tells a screen reader "mixed"; it showed an empty box until 2026-12-10 (Tej: "Draw
 * the Mixed Mark"). The mixed mark wins over `checked`, so a "select all" can pass both while it works out which.
 */
export const Mixed: Story = {
    render: () => (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Checkbox indeterminate>All routers (2 of 5 picked)</Checkbox>
            <Checkbox indeterminate checked>Checked and mixed</Checkbox>
            <Checkbox indeterminate generic>Generic, mixed</Checkbox>
            <Checkbox checked>Every router</Checkbox>
        </div>
    ),
    play: async ({canvasElement}) => {
        const boxes = within(canvasElement).getAllByRole("checkbox");
        const shown = (box: HTMLElement) =>
            [...box.querySelectorAll("svg")].filter((svg) => getComputedStyle(svg).display !== "none");
        for (const box of boxes.slice(0, 3)) {
            await expect(box).toHaveAttribute("aria-checked", "mixed");
            const visible = shown(box);
            await expect(visible).toHaveLength(1);
            await expect(visible[0]).toHaveAttribute("data-mixed-mark");
        }
        // A plain checked box still shows its check, not the dash.
        const check = shown(boxes[3]);
        await expect(check).toHaveLength(1);
        await expect(check[0].hasAttribute("data-mixed-mark")).toBe(false);
    },
};

/**
 * ★ Under a finger a Checkbox or Radio is never under 44 (Tej, 2026-12-10, "44 Under a Finger", as MenuItem rows):
 * the control grows, centring its glyph and label, and a wrapping label keeps its glyph on the first line. A mouse
 * keeps the size above. A test can't make this browser a touch screen, so it checks the controls ask for the minimum
 * (MenuItem's OnATouchScreen proves the same utility answers 44 under `(pointer: coarse)`); open it on a phone to see.
 */
export const OnATouchScreen: Story = {
    render: () => (
        <div data-density="tight" style={{display: "grid", gap: 0, justifyItems: "start", maxWidth: 320}}>
            <Checkbox size="sm">Small</Checkbox>
            <Checkbox size="md" defaultChecked>Medium</Checkbox>
            <Checkbox size="md">A label long enough to wrap onto a second line keeps its box on the first</Checkbox>
            <RadioGroup defaultValue="a" aria-label="Touch radios" style={{display: "grid", justifyItems: "start"}}>
                <Radio value="a" size="sm">Small radio</Radio>
                <Radio value="b" size="md">Medium radio</Radio>
            </RadioGroup>
        </div>
    ),
    play: async ({canvasElement}) => {
        const controls = [...canvasElement.querySelectorAll<HTMLElement>("[role='checkbox'], [role='radio']")];
        await expect(controls).toHaveLength(5);
        for (const control of controls) await expect(control.classList.contains("pointer-coarse:min-h-11")).toBe(true);
        // Under a mouse nothing grew: a one-line Small control is its line's height, well under 44.
        await expect(controls[0].getBoundingClientRect().height).toBeLessThan(30);
        // And the glyph sits on the FIRST line of the wrapping label, not in the middle of it.
        const wrap = controls[2];
        const glyph = wrap.querySelector("[aria-hidden]")!.getBoundingClientRect();
        const label = wrap.querySelector("span > span:last-child")!.getBoundingClientRect();
        await expect(label.height).toBeGreaterThan(glyph.height * 1.5);
        await expect(Math.abs(glyph.top - label.top)).toBeLessThan(1);
    },
};
