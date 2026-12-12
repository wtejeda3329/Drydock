import {expect, userEvent} from 'storybook/test';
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

/** The focus ring's box: the element's box grown by its outline's offset and width. */
function ringBox(el: Element) {
    const style = getComputedStyle(el);
    const grow = parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth);
    const r = el.getBoundingClientRect();
    return {left: r.left - grow, top: r.top - grow, right: r.right + grow, bottom: r.bottom + grow};
}

/** Every box from `el` up to `root` that clips, and how much of `el`'s focus ring it cuts off. */
function ringCuts(el: HTMLElement, root: HTMLElement): string[] {
    const ring = ringBox(el);
    const cuts: string[] = [];
    for (let box = el.parentElement; box; box = box === root ? null : box.parentElement) {
        const style = getComputedStyle(box);
        if (style.overflowX === "visible" && style.overflowY === "visible") continue;
        const r = box.getBoundingClientRect();
        const left = r.left + box.clientLeft;
        const top = r.top + box.clientTop;
        const cut = Math.max(left - ring.left, top - ring.top, ring.right - (left + box.clientWidth), ring.bottom - (top + box.clientHeight));
        if (cut > 0.01) cuts.push(`${box.tagName.toLowerCase()} cuts ${cut.toFixed(1)}px`);
    }
    return cuts;
}

const ALL_DONE: Step[] = STEPS.map((step) => ({...step, complete: true}));

/**
 * **A focused step's ring shows whole**, above, below and at both ends. The row scrolls sideways, and a scroller clips
 * what spills out of it, so the ring used to be cut off wherever the pills touch the row's edges. The pills stay
 * exactly where they were: the test measures them against the stepper's box. And the room never reaches past the
 * stepper's end, where it widened the page and a phone's page slid sideways (2026-12-11).
 */
export const FocusRingShows: Story = {
    parameters: {layout: "fullscreen"},
    render: (args) => (
        <div style={{display: "grid", gap: 32, padding: 16}}>
            <div data-stepper="fits">
                <Stepper {...args} label="Fits" onStepChange={() => {}} />
            </div>
            <div data-stepper="too-wide" style={{width: 300}}>
                <Stepper {...args} label="Too wide" steps={ALL_DONE} current={3} onStepChange={() => {}} />
            </div>
            <div data-stepper="exact">
                <Stepper {...args} label="Exact" onStepChange={() => {}} />
            </div>
            <div data-stepper="rtl" dir="rtl" style={{width: 300}}>
                <Stepper {...args} label="Right to left" steps={ALL_DONE} current={3} canNavigateTo={everyStep} onStepChange={() => {}} />
            </div>
        </div>
    ),
    play: async ({canvasElement}) => {
        const root = (name: string) => canvasElement.querySelector<HTMLElement>(`[data-stepper="${name}"] > *`)!;
        for (const name of ["fits", "too-wide"]) {
            const box = root(name).getBoundingClientRect();
            const first = root(name).querySelector("button")!.getBoundingClientRect();
            await expect(Math.abs(first.left - box.left), `${name}: the first step starts the row`).toBeLessThan(0.01);
            await expect(Math.abs(first.top - box.top), `${name}: the steps fill its height`).toBeLessThan(0.01);
            await expect(Math.abs(first.bottom - box.bottom), `${name}: the steps fill its height`).toBeLessThan(0.01);
            const ol = root(name).querySelector("ol")!;
            const row = ol.getBoundingClientRect();
            await expect(row.right - box.right, `${name}: nothing past the stepper's end`).toBeLessThan(0.01);
            // The end's room is there only while the row scrolls, so a row that fits never scrolls for it.
            if (name === "fits") await expect(ol.scrollWidth - ol.clientWidth, "fits: nothing to scroll").toBeLessThan(1);
        }
        // The first step you can go back to, at the row's left edge.
        await userEvent.tab();
        const back = root("fits").querySelector<HTMLElement>("li:first-child button")!;
        await expect(document.activeElement).toBe(back);
        await expect(back.matches(":focus-visible")).toBe(true);
        await expect(ringCuts(back, root("fits")), "the first step's ring").toEqual([]);
        // A row that scrolls (once it has scrolled itself to the current step, the last, which sits at the box's
        // edge as it always did): a step scrolled to its right edge, then focused from the keyboard, which scrolls
        // it clear of the edge by its ring's room (`scroll-padding`), so its ring shows.
        const narrow = root("too-wide");
        const row = narrow.querySelector("ol")!;
        await new Promise((done) => setTimeout(done, 700));
        const lastStep = narrow.querySelector<HTMLElement>("li:last-child button")!;
        await expect(Math.abs(lastStep.getBoundingClientRect().right - narrow.getBoundingClientRect().right), "the current last step at the box's edge").toBeLessThan(1);
        const third = narrow.querySelector<HTMLElement>("li:nth-child(3) button")!;
        row.scrollLeft += third.getBoundingClientRect().right - narrow.getBoundingClientRect().right;
        third.focus();
        await new Promise((done) => setTimeout(done, 400));
        await expect(third.matches(":focus-visible")).toBe(true);
        await expect(Math.abs(narrow.getBoundingClientRect().right - third.getBoundingClientRect().right - 4), "the ring's room short of the right edge").toBeLessThan(1);
        await expect(ringCuts(third, narrow), "a step's ring at the right edge").toEqual([]);
        // Steps that fill the stepper exactly never scroll it, not for the end's room either: that is only for a row
        // that scrolls anyway (Tej's pick "Room at the Start", 2026-12-11).
        const fitsSteps = root("fits").querySelectorAll("li");
        const span = fitsSteps[fitsSteps.length - 1].getBoundingClientRect().right - fitsSteps[0].getBoundingClientRect().left;
        canvasElement.querySelector<HTMLElement>('[data-stepper="exact"]')!.style.width = `${span}px`;
        await new Promise((done) => setTimeout(done, 200));
        const exactRow = root("exact").querySelector("ol")!;
        await expect(Math.abs(exactRow.lastElementChild!.getBoundingClientRect().right - root("exact").getBoundingClientRect().right), "exact: the steps fill it").toBeLessThan(1);
        await expect(exactRow.scrollWidth - exactRow.clientWidth, "exact: nothing to scroll").toBeLessThan(1);
        // Right to left, the row scrolls the other way, to the current step, and keeps the same room at its end.
        const rtl = root("rtl");
        await expect(rtl.querySelector("ol")!.scrollLeft, "rtl: scrolled to the current step").toBeLessThan(0);
        const rtlCurrent = rtl.querySelectorAll("li")[3].getBoundingClientRect();
        const rtlBox = rtl.getBoundingClientRect();
        await expect(rtlCurrent.left >= rtlBox.left - 1 && rtlCurrent.right <= rtlBox.right + 1, "rtl: the current step in view").toBe(true);
        await expect(await lastStepAtTheEnd(rtl), "rtl: the last step's ring at the end").toEqual([]);
    },
};

/**
 * Every step reachable, the current one too, so the last step takes focus while it's the current one. By default the
 * only reachable last step is one ahead of you, which wears the upcoming number's disabled ink (a design decision),
 * and axe's contrast check fails it on a control.
 */
const everyStep = () => true;

/** Scrolls a stepper's row to its end and focuses its last step (after a key, so the ring shows); what cuts its ring. */
async function lastStepAtTheEnd(root: HTMLElement) {
    const row = root.querySelector("ol")!;
    row.scrollLeft = getComputedStyle(row).direction === "rtl" ? -row.scrollWidth : row.scrollWidth;
    const last = root.querySelector<HTMLElement>("li:last-child button")!;
    last.focus();
    await new Promise((done) => setTimeout(done, 400));
    await expect(last.matches(":focus-visible"), "the last step, focused from the keyboard").toBe(true);
    return ringCuts(last, root);
}

function Flips() {
    const [vertical, setVertical] = useState(false);
    return (
        <div style={{display: "grid", gap: 16, padding: 16, justifyItems: "start"}}>
            <Button hierarchy="secondary" size="sm" onClick={() => setVertical((was) => !was)}>Flip Orientation</Button>
            <div data-stepper="flips" style={{width: 300}}>
                <Stepper steps={ALL_DONE} current={3} canNavigateTo={everyStep} orientation={vertical ? "vertical" : "horizontal"} label="Flips" onStepChange={() => {}} />
            </div>
        </div>
    );
}

/**
 * **Flipped and back.** An app that turns a stepper vertical on a wide screen (Fleet's server page) renders a new row
 * when it turns back, and the row still gets the room past its last step once it scrolls (review, 2026-12-11: the
 * watch stayed on the old row, so the last step's ring was cut).
 */
export const FlippedAndBack: Story = {
    parameters: {layout: "fullscreen"},
    render: () => <Flips />,
    play: async ({canvas, canvasElement}) => {
        const stepperNow = () => canvasElement.querySelector<HTMLElement>('[data-stepper="flips"] > *')!;
        await userEvent.tab();
        await new Promise((done) => setTimeout(done, 700));
        await expect(await lastStepAtTheEnd(stepperNow()), "before the flip: the last step's ring at the end").toEqual([]);
        canvas.getByRole("button", {name: "Flip Orientation"}).focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvasElement.querySelector('[data-stepper="flips"] > ol'), "vertical").not.toBeNull();
        await userEvent.keyboard("{Enter}");
        await new Promise((done) => setTimeout(done, 700));
        await expect(stepperNow().tagName, "horizontal again").toBe("DIV");
        await expect(await lastStepAtTheEnd(stepperNow()), "after it: the last step's ring at the end").toEqual([]);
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
