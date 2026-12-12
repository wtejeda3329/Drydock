import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor} from 'storybook/test';
import {FishIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {MenuItem, MenuItemGroup} from '../Selections/MenuItem';
import {Drawer, type DrawerSide} from './Drawer';

const SIDES: DrawerSide[] = ["bottom", "left", "right"];

const meta: Meta<typeof Drawer> = {
    title: "Components/Universal/Modal & Drawer/Drawer",
    component: Drawer,
    args: {
        side: "bottom",
        title: "Drawer Title",
        description: "Put whatever content you want in here",
        cancel: {label: "Action"},
        confirm: {label: "Action"},
        dismissible: true,
        handle: true,
        swipeToDismiss: true,
        icon: FishIcon,
    },
    argTypes: {
        swipeToDismiss: {control: "boolean"},
        tint: {control: "inline-radio", options: ["brand", "neutral"]},
        overlay: {control: "boolean"},
        pill: {control: "boolean"},
        side: {control: "select", options: SIDES},
        title: {control: "text"},
        description: {control: "text"},
        dismissible: {control: "boolean"},
        handle: {control: "boolean"},
        disablePointerDismissal: {control: "boolean"},
        icon: {control: false},
        cancel: {control: false},
        confirm: {control: false},
        footer: {control: false},
        trigger: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => <Drawer {...args} trigger={<Button hierarchy="secondary">Open the drawer</Button>} />,
};

export default meta;

type Story = StoryObj<typeof Drawer>;

/** The phone sheet: slides up from the bottom edge. */
export const Playground: Story = {};

export const Sides: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 12, flexWrap: "wrap"}}>
            {SIDES.map((side) => (
                <Drawer key={side} {...args} side={side} trigger={<Button hierarchy="secondary">{side}</Button>} />
            ))}
        </div>
    ),
};

function ControlledExample() {
    const [open, setOpen] = useState(false);
    const [sort, setSort] = useState("volume");
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Button hierarchy="secondary" onClick={() => setOpen(true)}>
                Sort markets
            </Button>
            <Drawer open={open} onOpenChange={setOpen} title="Sort by" confirm={{label: "Done"}} cancel={false}>
                <MenuItemGroup type="single" value={sort} onValueChange={setSort} aria-label="Sort by">
                    <MenuItem value="volume">Volume</MenuItem>
                    <MenuItem value="newest">Newest</MenuItem>
                    <MenuItem value="closing">Closing soon</MenuItem>
                </MenuItemGroup>
            </Drawer>
            <span className="body-sm text-text-secondary">sort: {sort}</span>
        </div>
    );
}

/** A sheet full of MenuItems — the mobile pattern for pickers. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/**
 * A side drawer with long content scrolls its body.
 *
 * **Where the body is cut off, it fades.** The header and the footer stay
 * put, so the body ends under one and over the other; each of those edges
 * ramps out while something is hidden behind it, and only then (Tej,
 * 2026-12-05). At the top the first line is whole and the bottom fades; in the
 * middle both do; at the end only the top. Modal and Sheet do the same: it is
 * the one `DialogBody`.
 */
export const Scrolling: Story = {
    render: (args) => (
        <Drawer {...args} side="right" title="Terms" cancel={false} confirm={{label: "Accept"}} trigger={<Button hierarchy="secondary">Open terms</Button>}>
            {Array.from({length: 30}, (_, i) => (
                <p key={i}>
                    Clause {i + 1}: Put whatever content you want in here. It scrolls inside the sheet while the header and footer stay put.
                </p>
            ))}
        </Drawer>
    ),
};

/**
 * The Scrolling story, opened and scrolled by a test: which edges fade, and
 * when. Not in the sidebar — it opens itself, checks and closes again.
 *
 * It closes before it ends so the page is left as it was found; the open
 * drawer's own accessibility is `ScrollingByKeyboard`'s to prove.
 */
export const ScrollingFades: Story = {
    ...Scrolling,
    tags: ["!dev", "!autodocs"],
    play: async ({canvas}) => {
        await userEvent.click(canvas.getByRole("button", {name: "Open terms"}));
        const body = await waitFor(() => {
            const el = document.querySelector<HTMLElement>("[data-drawer-scroll]");
            if (el === null) throw new Error("the drawer has not opened");
            return el;
        });
        const fades = () => `${body.dataset.fadeTop} ${body.dataset.fadeBottom}`;
        // At the top: nothing is hidden above, so the first line is whole.
        await waitFor(() => expect(fades()).toBe("false true"));
        body.scrollTop = 300;
        await waitFor(() => expect(fades()).toBe("true true"));
        body.scrollTop = body.scrollHeight;
        await waitFor(() => expect(fades()).toBe("true false"));
        // A clause added later is noticed without a scroll.
        const more = document.createElement("p");
        more.textContent = "One more clause, added after it opened.";
        more.style.height = "400px";
        body.append(more);
        await waitFor(() => expect(fades()).toBe("true true"));
        more.remove();
        await waitFor(() => expect(fades()).toBe("true false"));
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(document.querySelector("[data-drawer-scroll]")).toBeNull());
    },
};

/**
 * Nothing is drawn along the screen's edge (Tej, 2026-12-11: "sheets and side panels should NEVER have the mist
 * shadow - it looks weird since it shows up on the edge borders too... They can stay in the modals though"). Each
 * side opened in turn: no shadow, no inner glow, and a border only on its open edge. Not in the sidebar.
 */
export const NothingOnTheScreensEdge: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 12}}>
            {SIDES.map((side) => (
                <Drawer key={side} {...args} side={side} title={`From the ${side}`} trigger={<Button hierarchy="secondary">{`Open ${side}`}</Button>} />
            ))}
        </div>
    ),
    tags: ["!dev", "!autodocs"],
    play: async ({canvas}) => {
        // Which border each side keeps: the one edge that faces the page.
        const open: Record<DrawerSide, string> = {bottom: "top", left: "right", right: "left"};
        for (const side of SIDES) {
            await userEvent.click(canvas.getByRole("button", {name: `Open ${side}`}));
            const panel = await waitFor(() => {
                const el = document.querySelector<HTMLElement>("[data-slot='drawer']");
                if (el === null) throw new Error(`the ${side} drawer has not opened`);
                return el;
            });
            const look = getComputedStyle(panel);
            await expect(look.boxShadow).toBe("none");
            await expect(getComputedStyle(panel, "::after").boxShadow).toBe("none");
            for (const edge of ["top", "right", "bottom", "left"]) {
                await expect(`${edge} ${look.getPropertyValue(`border-${edge}-width`)}`).toBe(`${edge} ${edge === open[side] ? "1px" : "0px"}`);
            }
            await userEvent.keyboard("{Escape}");
            await waitFor(() => expect(document.querySelector("[data-slot='drawer']")).toBeNull());
        }
    },
};

/**
 * The Scrolling story, reached from the keyboard. Its body is thirty clauses
 * and nothing else, so nothing in it can take focus — and a scroller is
 * scrolled by whatever in it has focus. The body is therefore a Tab stop
 * itself, and only while that is so: give it a button and the stop goes,
 * because focus on the button already scrolls it.
 *
 * ⚠️ It ends OPEN on purpose: the accessibility check reads the page as the
 * story leaves it, and this is the page that used to fail
 * `scrollable-region-focusable`.
 */
export const ScrollingByKeyboard: Story = {
    ...Scrolling,
    tags: ["!dev", "!autodocs"],
    play: async ({canvas}) => {
        await userEvent.click(canvas.getByRole("button", {name: "Open terms"}));
        const body = await waitFor(() => {
            const el = document.querySelector<HTMLElement>("[data-drawer-scroll]");
            if (el === null) throw new Error("the drawer has not opened");
            return el;
        });
        // Only words, cut off: the body is what Tab lands on.
        await waitFor(() => expect(body.getAttribute("tabindex")).toBe("0"));
        body.focus();
        // (With focus there the browser's own keys scroll it. A story's key presses are made up and
        // scroll nothing, so the keys themselves are pressed for real in `scripts/verify`.)
        await expect(document.activeElement).toBe(body);
        // A control arrives: it takes the keyboard, and the body is no longer a stop.
        const control = document.createElement("button");
        control.type = "button";
        control.textContent = "Read the summary";
        body.append(control);
        await waitFor(() => expect(body.hasAttribute("tabindex")).toBe(false));
        control.remove();
        await waitFor(() => expect(body.getAttribute("tabindex")).toBe("0"));
    },
};

/**
 * **Swipe it away.** On a touch device, drag a bottom sheet down to dismiss:
 * past roughly a third of its height, or a fast flick from anywhere above
 * that. Anything shorter springs back.
 *
 * ⚠️ The `handle` used to draw the affordance and honour NOTHING — no
 * pointer, touch or drag handling anywhere in the component — which is worse
 * than having no handle at all (Tej, 2026-09-22).
 *
 * ⚠️ Drag from the handle ALWAYS; from the body only while the body is
 * scrolled to the top, or the sheet fights its own content and a long drawer
 * becomes impossible to read. Scroll this one down and try — the sheet stays
 * put and the text moves instead.
 */
export const SwipeToDismiss: Story = {
    render: (args) => (
        <Drawer
            {...args}
            side="bottom"
            handle
            title="Terms"
            cancel={false}
            confirm={{label: "Accept"}}
            trigger={<Button hierarchy="secondary">Open a tall sheet</Button>}
        >
            {Array.from({length: 24}, (_, i) => (
                <p key={i}>
                    Clause {i + 1}: put whatever content you want in here. It scrolls inside the
                    sheet while the header and footer stay put.
                </p>
            ))}
        </Drawer>
    ),
};

/**
 * The SwipeToDismiss sheet, dragged by a test's finger: let go, and the sheet goes on from where the finger left it,
 * back to rest after a short drag or out of the screen after a flick. It used to jump back to rest the moment the
 * finger lifted, and only then spring or slide out: the drag moved it with `transform`, and the sheet animates
 * `translate`. Not in the sidebar.
 */
export const SwipeLetsGoWhereTheFingerIs: Story = {
    ...SwipeToDismiss,
    tags: ["!dev", "!autodocs"],
    play: async ({canvas}) => {
        await userEvent.click(canvas.getByRole("button", {name: "Open a tall sheet"}));
        const panel = await waitFor(() => {
            const el = document.querySelector<HTMLElement>("[data-slot='drawer']");
            if (el === null) throw new Error("the drawer has not opened");
            return el;
        });
        await waitFor(() => expect(panel.hasAttribute("data-starting-style") || panel.getAnimations().length > 0).toBe(false));
        const handle = panel.querySelector<HTMLElement>("[data-drawer-handle]")!;
        const rest = panel.getBoundingClientRect().top;
        const startY = rest + 8;
        const finger = (type: string, y: number) =>
            handle.dispatchEvent(new PointerEvent(type, {pointerId: 7, pointerType: "touch", isPrimary: true, clientX: 100, clientY: y, bubbles: true, cancelable: true, composed: true}));
        const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const offset = () => panel.getBoundingClientRect().top - rest;

        // A short, slow drag: let go, and it springs back from where it was.
        const short = Math.min(100, panel.getBoundingClientRect().height / 5);
        finger("pointerdown", startY);
        finger("pointermove", startY + 10);
        finger("pointermove", startY + short);
        await waitFor(() => expect(Math.round(offset())).toBe(Math.round(short)));
        await new Promise((resolve) => setTimeout(resolve, 500));
        finger("pointerup", startY + short);
        await nextFrame();
        await expect(offset(), "a frame after letting go, it is still near the finger").toBeGreaterThan(short / 2);
        await waitFor(() => expect(Math.abs(offset()), "…and springs back to rest").toBeLessThan(1));
        await expect(document.querySelector("[data-slot='drawer']"), "a short drag doesn't dismiss").toBe(panel);

        // A flick: let go, and it carries on out from where the finger left it, never back toward rest first.
        const flick = 120;
        finger("pointerdown", startY);
        finger("pointermove", startY + 10);
        finger("pointermove", startY + flick);
        finger("pointerup", startY + flick);
        await nextFrame();
        await expect(offset(), "a frame after the flick, it has gone on from the finger").toBeGreaterThanOrEqual(flick - 1);
        await waitFor(() => expect(document.querySelector("[data-slot='drawer']"), "the flick dismisses it").toBeNull());
    },
};
