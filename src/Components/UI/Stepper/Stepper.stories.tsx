import {expect} from 'storybook/test';
import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Button} from '../Button/Button';
import {Stepper, type Step} from './Stepper';

const STEPS: Step[] = [
    {label: "Location", complete: true},
    {label: "Plan", complete: true},
    {label: "Shipping Info", complete: false},
    {label: "Payment", complete: false},
];

const meta: Meta<typeof Stepper> = {
    title: "Components/Universal/Stepper/Stepper",
    component: Stepper,
    args: {steps: STEPS, current: 2, orientation: "horizontal", size: "md"},
    argTypes: {
        orientation: {control: "inline-radio", options: ["horizontal", "vertical"]},
        size: {control: "inline-radio", options: ["md", "sm"]},
        steps: {control: false},
        onStepChange: {control: false},
        canNavigateTo: {control: false},
    },
};
export default meta;
type Story = StoryObj<typeof Stepper>;

/**
 * **Click the steps.** Everything behind you is reachable — you have been
 * there. "Payment" is not, because "Shipping Info" is not complete yet, and
 * it has **no hover state**: a hover is a promise, and a control that will
 * not answer should not make one.
 *
 * Tick "Shipping Info" with the button and watch Payment become reachable.
 */
export const Playground: Story = {
    render: (args) => {
        const Demo = () => {
            const [steps, setSteps] = useState(STEPS)
            const [current, setCurrent] = useState(2)
            const done = steps[current]?.complete === true
            return (
                <div className="flex flex-col gap-10xl">
                    <Stepper {...args} steps={steps} current={current} onStepChange={setCurrent} />
                    <div className="flex items-center gap-md">
                        <Button
                            hierarchy="secondary"
                            size="sm"
                            onClick={() =>
                                setSteps((all) => all.map((s, i) => (i === current ? {...s, complete: !done} : s)))
                            }
                        >
                            {done ? `Un-complete "${String(steps[current]?.label)}"` : `Complete "${String(steps[current]?.label)}"`}
                        </Button>
                        <span className="body-sm text-text-tertiary">
                            On step {current + 1} of {steps.length}
                        </span>
                    </div>
                </div>
            )
        }
        return <Demo />
    },
};

/** Vertical, for a form that runs down the side of a page. */
export const Vertical: Story = {args: {orientation: "vertical"}};

/** Small — the same two orientations at the denser size. */
export const Small: Story = {
    render: (args) => (
        <div className="flex flex-col gap-10xl">
            <Stepper {...args} size="sm" onStepChange={() => {}} />
            <Stepper {...args} size="sm" orientation="vertical" onStepChange={() => {}} />
        </div>
    ),
};

/**
 * **It side-scrolls on a phone.** Four steps do not fit 390px, and the
 * alternatives are both worse: wrapping turns a sequence into a paragraph,
 * and shrinking truncates the labels that say what the steps are. Narrow
 * this frame and drag the row.
 */
export const OnAPhone: Story = {
    parameters: {viewport: {defaultViewport: "mobile1"}, layout: "fullscreen"},
    render: (args) => (
        <div style={{padding: 16}}>
            <div style={{outline: "1px dashed var(--dd-stroke-neutral-subtle)"}}>
                <Stepper {...args} onStepChange={() => {}} />
            </div>
        </div>
    ),
};

/**
 * **The current step stays in view.** Three steps in on a phone-width row, the row has scrolled itself so the step
 * you're on is showing (it used to sit at the start, with the current step off the screen). The test measures it.
 */
export const CurrentStepInView: Story = {
    args: {current: 3},
    parameters: {layout: "fullscreen"},
    render: (args) => (
        <div style={{width: 358, padding: 16}}>
            <Stepper {...args} label="Checkout steps" onStepChange={() => {}} />
        </div>
    ),
    play: async ({canvas}) => {
        const row = canvas.getByRole("list", {name: "Checkout steps"});
        const pill = row.children[3] as HTMLElement;
        await new Promise((r) => setTimeout(r, 600));
        const rowBox = row.getBoundingClientRect(), pillBox = pill.getBoundingClientRect();
        await expect(row.scrollLeft, "the row scrolled").toBeGreaterThan(0);
        await expect(pillBox.left >= rowBox.left - 1 && pillBox.left < rowBox.right, "the current step is in view").toBe(true);
    },
};

/**
 * **Read-only.** Without `onStepChange` nothing is reachable and nothing
 * hovers — the stepper is telling you where you are, not offering to move
 * you.
 */
export const ReadOnly: Story = {args: {onStepChange: undefined}};

const SETUP: Step[] = [
    {label: "Plug In", complete: true},
    {label: "Set Up", complete: true},
    // It ran and failed, and the flow carries on past it: `complete` keeps
    // the step after it reachable, `failed` draws the ✗.
    {label: "Checks", complete: true, failed: true},
    {label: "Fleet and Label"},
];

/**
 * **A step that failed.** A run looked back on: Checks ran and failed, and
 * the flow went on to its last step. A failed step behind you wears a red ✗
 * where the tick goes, and still says "Go Back" under the cursor. Like the
 * tick, it is display only: `complete` still decides what can be reached.
 * (Tej, 2026-11-13, for Fleet's Set Up history.)
 */
export const Failed: Story = {
    args: {steps: SETUP, current: 3, generic: true},
    render: (args) => (
        <div className="flex flex-col gap-10xl">
            <Stepper {...args} label="Setup steps" onStepChange={() => {}} />
            <Stepper {...args} label="Setup steps, down the side" orientation="vertical" onStepChange={() => {}} />
        </div>
    ),
    play: async ({canvas}) => {
        const [row] = canvas.getAllByRole("list", {name: "Setup steps"});
        const checks = row.children[2]!.querySelector("button")!;
        await expect(checks, "named as failed").toHaveAccessibleName("Go back to Checks (failed)");
        await expect(checks.querySelector("svg"), "a cross, not a check").not.toBeNull();
        await expect(row.children[0]!.querySelector("button"), "a done step stays plain").toHaveAccessibleName("Go back to Plug In");
    },
};
