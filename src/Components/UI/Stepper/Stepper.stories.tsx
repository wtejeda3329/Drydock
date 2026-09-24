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
                        <span className="body-lg text-text-tertiary">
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
 * **Read-only.** Without `onStepChange` nothing is reachable and nothing
 * hovers — the stepper is telling you where you are, not offering to move
 * you.
 */
export const ReadOnly: Story = {args: {onStepChange: undefined}};
