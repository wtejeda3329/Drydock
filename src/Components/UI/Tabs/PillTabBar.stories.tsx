import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor, within} from 'storybook/test';
import {
    AppWindowIcon, ClipboardTextIcon, CompassRoseIcon, CursorClickIcon, IdentificationCardIcon, InfoIcon,
    ListDashesIcon, MusicNoteIcon, PokerChipIcon, ShrimpIcon, SpinnerGapIcon, TabsIcon,
} from '@phosphor-icons/react';
import {TabPanel, Tabs, type TabValue} from './Tabs';
import {PillTab} from './PillTab';
import {PillTabBar} from './PillTabBar';

const TOOLS = [
    ["buttons", "Buttons", CursorClickIcon],
    ["navigation", "Navigation", CompassRoseIcon],
    ["tabs", "Tabs", TabsIcon],
    ["cards", "Cards", IdentificationCardIcon],
    ["forms", "Forms", ClipboardTextIcon],
    ["modals", "Modals", AppWindowIcon],
    ["media", "Media", MusicNoteIcon],
    ["lists", "Lists", ListDashesIcon],
    ["chips", "Chips", PokerChipIcon],
    ["brand", "Brand", ShrimpIcon],
    ["loading", "Loading", SpinnerGapIcon],
    ["info", "Info", InfoIcon],
] as const;

const meta: Meta<typeof PillTabBar> = {
    title: "Components/Universal/Tabs/PillTabBar",
    component: PillTabBar,
    args: {
        size: "lg",
        labels: "active",
        orientation: "horizontal",
        defaultValue: "buttons",
        activateOnFocus: false,
    },
    argTypes: {
        size: {control: "select", options: ["lg", "md", "sm", "xs"]},
        labels: {control: "select", options: ["active", "always"]},
        orientation: {control: "select", options: ["horizontal", "vertical"]},
        layout: {control: "select", options: ["stacked", "inline"], if: {arg: "orientation", eq: "vertical"}},
        generic: {control: "boolean"},
        elevated: {control: "boolean"},
        fill: {control: "text"},
        activateOnFocus: {control: "boolean"},
        value: {control: false},
        onValueChange: {control: false},
    },
    render: (args) => (
        <PillTabBar {...args}>
            {TOOLS.map(([value, label, Icon]) => (
                <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
            ))}
        </PillTabBar>
    ),
};

export default meta;

type Story = StoryObj<typeof PillTabBar>;

export const Playground: Story = {};

/** Resume the paused animations. */
// eslint-disable-next-line storybook/context-in-play-function -- Web Animations' `play`, not a story's play function
const resumeAll = () => document.getAnimations().forEach((animation) => animation.play());

/** Where the pill is drawn: its three pieces mid-move, else the pill at rest. */
function pillSpan(list: HTMLElement) {
    const [, , rest, pieces] = Array.from(list.querySelector("[data-pill-indicator]")!.children) as HTMLElement[];
    if (pieces!.style.visibility === "visible") return {left: pieces!.children[0]!.getBoundingClientRect().left, right: pieces!.children[2]!.getBoundingClientRect().right, moving: true};
    const r = rest!.getBoundingClientRect();
    return {left: r.left, right: r.right, moving: false};
}

/**
 * ONE pill moves (2026-12-10, Tej: "improve both vastly"): on a change of tab it slides and stretches to the new tab,
 * the tabs between glide over, the tray grows or shrinks with it, the new label fades in as it arrives. Every piece
 * moves by transform and opacity, so the motion runs off the main thread. The test: clicking a far tab starts the
 * pill where the old tab was, a second click mid-move carries on from where the pill is drawn (no jump), and at rest
 * the pill sits exactly on the active tab, the list paints its own tray again and no fading copy of a label is left.
 */
export const PillMoves: Story = {
    args: {size: "xl"},
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const list = canvas.getByRole("tablist");
        const start = list.querySelector<HTMLElement>("[role=tab][data-active]")!.getBoundingClientRect();
        await userEvent.click(canvas.getByRole("tab", {name: "Lists"}));
        // The move starts where the old tab was (the pieces, paused at their first frame). Wait for it to start: on a
        // busy machine React can commit the click a moment after the click returns.
        await waitFor(() => expect(document.getAnimations().length).toBeGreaterThan(0), {interval: 5, timeout: 1000});
        document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; });
        const first = pillSpan(list);
        await expect(first.moving).toBe(true);
        await expect(Math.abs(first.left - start.left)).toBeLessThan(1.5);
        // Mid-move, a second tab: the pill carries on from where it is drawn.
        document.getAnimations().forEach((a) => { a.currentTime = 150; });
        const mid = pillSpan(list);
        // Clicked while the move is held at that frame, so "where it is drawn" is exactly `mid`.
        const held = document.getAnimations();
        await userEvent.click(canvas.getByRole("tab", {name: "Navigation"}));
        await waitFor(() => expect(document.getAnimations().some((a) => !held.includes(a))).toBe(true), {interval: 5, timeout: 1000});
        document.getAnimations().forEach((a) => { a.pause(); if (!a.effect?.getTiming().delay) a.currentTime = 0; });
        const again = pillSpan(list);
        await expect(Math.abs(again.left - mid.left)).toBeLessThan(1.5);
        await expect(Math.abs(again.right - mid.right)).toBeLessThan(1.5);
        resumeAll();
        // At rest: on the active tab, exactly.
        await waitFor(() => expect(pillSpan(list).moving).toBe(false), {timeout: 2000});
        const tab = canvas.getByRole("tab", {name: "Navigation"}).getBoundingClientRect();
        const rest = pillSpan(list);
        await expect(Math.abs(rest.left - tab.left)).toBeLessThan(0.5);
        await expect(Math.abs(rest.right - tab.right)).toBeLessThan(0.5);
        await expect(list.style.backgroundColor).toBe("");
        await expect(list.querySelectorAll("[role=tab] > span[aria-hidden]").length).toBe(0);
    },
};

/** The pill at rest, once it has been placed on the chosen tab. */
const restingPill = (list: HTMLElement) => [...list.querySelectorAll<HTMLElement>("[data-pill-indicator] span.rounded-pill")].find((el) => el.dataset.placed);

/**
 * In a box that's scaled, as a Modal or a Popover is while it opens from 95 %: the pill still sits exactly on its tab,
 * when it's placed, when the box reaches full size, and after a move. It used to measure the tab on screen (scaled)
 * and apply that size unscaled, so it came out about 5 % short and off its tab until the tab changed.
 */
export const InAScaledBox: Story = {
    args: {size: "lg", defaultValue: "tabs"},
    render: (args) => (
        <div data-scaled style={{transform: "scale(0.95)", transformOrigin: "top left"}}>
            <PillTabBar {...args} aria-label="Scaled">
                {TOOLS.slice(0, 4).map(([value, label, Icon]) => <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>)}
            </PillTabBar>
        </div>
    ),
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const list = canvas.getByRole("tablist", {name: "Scaled"});
        const box = canvasElement.querySelector<HTMLElement>("[data-scaled]")!;
        /** How far the pill's edges are from the chosen tab's, on screen. */
        const offBy = () => {
            const pill = restingPill(list)!.getBoundingClientRect();
            const tab = list.querySelector("[role=tab][data-active]")!.getBoundingClientRect();
            return Math.max(Math.abs(pill.left - tab.left), Math.abs(pill.right - tab.right), Math.abs(pill.top - tab.top), Math.abs(pill.bottom - tab.bottom));
        };
        await waitFor(() => expect(restingPill(list)).toBeDefined());
        await expect(offBy(), "placed while scaled").toBeLessThan(0.5);
        // The box reaches full size (a transform: nothing is laid out again).
        box.style.transform = "none";
        await expect(offBy(), "at full size").toBeLessThan(0.5);
        box.style.transform = "scale(0.95)";
        // A move, scaled: it starts where the old tab is and comes to rest on the new one.
        const start = list.querySelector("[role=tab][data-active]")!.getBoundingClientRect();
        await userEvent.click(canvas.getByRole("tab", {name: "Buttons"}));
        await waitFor(() => expect(document.getAnimations().length).toBeGreaterThan(0), {interval: 5, timeout: 1000});
        document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; });
        const first = pillSpan(list);
        await expect(first.moving).toBe(true);
        await expect(Math.abs(first.left - start.left), "the move starts on the old tab").toBeLessThan(1.5);
        await expect(Math.abs(first.right - start.right), "the move starts as wide as the old tab").toBeLessThan(1.5);
        resumeAll();
        await waitFor(() => expect(pillSpan(list).moving).toBe(false), {timeout: 2000});
        await expect(offBy(), "at rest after the move").toBeLessThan(0.5);
    },
};

/**
 * A bar with its own `fill` keeps it: at rest, after a move and after a click mid-move. The moving pill hands the
 * tray's look to two copies while it runs and puts the list's own paint back after; in 0.7.2 it CLEARED that paint
 * instead, which wiped the `fill` the bar sets inline, from the first render on (Fleet's Set Up and Help bars lost
 * their 10 % tray, 2026-12-10). The same goes for a tray with no `fill`: its class look comes back untouched.
 */
export const FillStaysOn: Story = {
    // Only the active tab labelled (the default), so tabs change width and the tray's copies cover the list mid-move.
    args: {elevated: false, size: "md"},
    render: (args) => (
        <div style={{display: "grid", gap: 16, justifyItems: "start"}}>
            <PillTabBar {...args} fill="surface-transparent-10" aria-label="With a fill">
                {TOOLS.slice(0, 4).map(([value, label, Icon]) => <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>)}
            </PillTabBar>
            <PillTabBar {...args} aria-label="Without one">
                {TOOLS.slice(0, 4).map(([value, label, Icon]) => <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>)}
            </PillTabBar>
        </div>
    ),
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const filled = canvas.getByRole("tablist", {name: "With a fill"});
        const plain = canvas.getByRole("tablist", {name: "Without one"});
        // What the token resolves to here, read from a probe painted with it.
        const probe = document.createElement("div");
        probe.style.backgroundColor = "var(--dd-surface-transparent-10)";
        filled.parentElement!.appendChild(probe);
        const fill = getComputedStyle(probe).backgroundColor;
        probe.remove();
        const paint = (list: HTMLElement) => getComputedStyle(list).backgroundColor;
        const plainAtRest = paint(plain);
        await expect(paint(filled)).toBe(fill);
        const settle = async () => {
            await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
            await new Promise((done) => requestAnimationFrame(() => done(null)));
        };
        // After a move.
        await userEvent.click(within(filled).getByRole("tab", {name: "Cards"}));
        await userEvent.click(within(plain).getByRole("tab", {name: "Cards"}));
        await settle();
        await expect(paint(filled)).toBe(fill);
        await expect(paint(plain)).toBe(plainAtRest);
        // After a click while the bar is still moving.
        await userEvent.click(within(filled).getByRole("tab", {name: "Buttons"}));
        await userEvent.click(within(filled).getByRole("tab", {name: "Navigation"}));
        await settle();
        await expect(paint(filled)).toBe(fill);
        await expect(filled.style.backgroundColor).toBe("var(--dd-surface-transparent-10)");
    },
};

/**
 * On a high card (Tej, 2026-12-11: "you can't see the tabs because of the high elevation backgrounds"). The chosen
 * pill was a solid `surface-primary-elevation-4`, nearly an elevation-4 card's own colour; it is see-through now, so
 * it steps up from whatever is under it, with its label in `text-primary`.
 */
export const OnAHighCard: Story = {
    parameters: {
        // The tabs at rest keep their 50 % ink (Figma; flagged to Tej 2026-09-14, see Vertical / Stacked): on this card
        // it measures under the 4.5:1 axe wants. What this story proves is the chosen tab, checked in its play.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    args: {size: "lg", labels: "always"},
    render: (args) => (
        <div className="rounded-lg bg-surface-primary-elevation-4 p-xl">
            <PillTabBar {...args} aria-label="On an elevation-4 card" defaultValue="tabs">
                {TOOLS.slice(0, 3).map(([value, label, Icon]) => <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>)}
            </PillTabBar>
        </div>
    ),
    play: async ({canvasElement}) => {
        const list = within(canvasElement).getByRole("tablist", {name: "On an elevation-4 card"});
        // The moving pill at rest: the indicator's rounded span, once it has been placed on the chosen tab.
        const pill = await waitFor(() => {
            const rest = [...list.querySelectorAll<HTMLElement>("[data-pill-indicator] span.rounded-pill")].find((el) => el.dataset.placed);
            if (!rest) throw new Error("the pill isn't placed yet");
            return rest;
        });
        const alpha = (colour: string) => Number(/rgba?\([^)]*?,\s*([\d.]+)\)/.exec(colour)?.[1] ?? (colour.startsWith("rgb(") ? 1 : NaN));
        // See-through, so the card shows through it and it can't match the card.
        await expect(alpha(getComputedStyle(pill).backgroundColor)).toBeLessThan(1);
        const probe = document.createElement("span");
        probe.style.color = "var(--dd-text-primary)";
        list.parentElement!.appendChild(probe);
        const ink = getComputedStyle(probe).color;
        probe.remove();
        await expect(getComputedStyle(within(list).getByRole("tab", {name: "Tabs"})).color).toBe(ink);
    },
};

/** PillTabBar/Vertical/Stacked (`orientation="vertical"`): square tiles, icon over label, no tray. ↑ / ↓ move focus. */
export const VerticalStacked: Story = {
    name: "Vertical / Stacked",
    parameters: {
        // A tab at rest paints its icon and label in surface-transparent-primary-action-50 (Figma). Over the bar's
        // own tinted tray that measures 3.82:1, under the 4.5:1 axe wants — a design decision flagged to Tej
        // 2026-09-14, not a bug to patch in a story. Hover lifts the ink to primary-contrast, and active to text-primary.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    args: {orientation: "vertical", layout: "stacked"},
    render: (args) => (
        <div style={{display: "flex", gap: 40, alignItems: "flex-start"}}>
            {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <PillTabBar key={size} {...args} size={size}>
                    {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                        <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                    ))}
                </PillTabBar>
            ))}
        </div>
    ),
};

/** PillTabBar/Vertical/InLine (`orientation="vertical" layout="inline"`): Horizontal pills, all as wide as the widest, left-aligned. */
export const VerticalInLine: Story = {
    name: "Vertical / InLine",
    parameters: {
        // A tab at rest paints its icon and label in surface-transparent-primary-action-50 (Figma). Over the bar's
        // own tinted tray that measures 3.82:1, under the 4.5:1 axe wants — a design decision flagged to Tej
        // 2026-09-14, not a bug to patch in a story. Hover lifts the ink to primary-contrast, and active to text-primary.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    args: {orientation: "vertical", layout: "inline"},
    render: (args) => (
        <div style={{display: "flex", gap: 40, alignItems: "flex-start"}}>
            {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <PillTabBar key={size} {...args} size={size}>
                    {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                        <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                    ))}
                </PillTabBar>
            ))}
        </div>
    ),
};

/** Counts (`count` on each PillTab): Figma's count text, at 70% of the label's ink, lined up at the right edge — Dock's inbox column (Figma 262:4651). */
export const VerticalInLineCounts: Story = {
    name: "Vertical / InLine with Counts",
    parameters: {a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}}},
    args: {orientation: "vertical", layout: "inline", size: "sm", defaultValue: "all"},
    render: (args) => (
        <div style={{width: 288}}>
            <PillTabBar {...args} aria-label="Inboxes" stretch>
                <PillTab value="all" count="13,343">All Inboxes</PillTab>
                <PillTab value="home" count="9,210">home@personal.example</PillTab>
                <PillTab value="work" count="3,912">team@business.example</PillTab>
                <PillTab value="hello" count="221">hello@business.example</PillTab>
            </PillTabBar>
        </div>
    ),
};

/** `generic`: the neutral bar for internal tools and text-heavy pages; `elevated={false}` drops the shadow on a plain page. */
export const Generic: Story = {
    args: {generic: true, labels: "always"},
    render: (args) => (
        <div style={{display: "grid", gap: 24, justifyItems: "start"}}>
            <PillTabBar {...args} aria-label="Help sections">
                {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                    <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                ))}
            </PillTabBar>
            <PillTabBar {...args} elevated={false} size="md" aria-label="Help sections, flat">
                {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                    <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                ))}
            </PillTabBar>
            <PillTabBar {...args} elevated={false} size="md" fill="surface-transparent-10" aria-label="Help sections, 10 % surface">
                {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                    <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                ))}
            </PillTabBar>
            <PillTabBar {...args} labels="active" aria-label="Help sections, collapsed">
                {TOOLS.slice(0, 8).map(([value, label, Icon]) => (
                    <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                ))}
            </PillTabBar>
        </div>
    ),
};

export const LabelsAlways: Story = {
    args: {labels: "always"},
    parameters: {
        // A tab at rest paints its label in surface-transparent-primary-action-50 (Figma): 3.82:1 on the tray, under
        // the 4.5:1 axe wants for text this size — a design decision flagged to Tej 2026-09-14, not a bug to patch in a
        // story. It passed before 2026-10-31 only because the bar's tabs were large enough to count as large text; on
        // the control scale they are one size down.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    render: (args) => (
        <PillTabBar {...args}>
            {TOOLS.slice(0, 5).map(([value, label, Icon]) => (
                <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
            ))}
        </PillTabBar>
    ),
};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, justifyItems: "start"}}>
            {(["lg", "md", "sm", "xs"] as const).map((size) => (
                <PillTabBar key={size} {...args} size={size}>
                    {TOOLS.slice(0, 6).map(([value, label, Icon]) => (
                        <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                    ))}
                </PillTabBar>
            ))}
        </div>
    ),
};

/** Inside `<Tabs>` the bar drives `TabPanel`s. */
export const WithPanels: Story = {
    render: (args) => (
        <Tabs defaultValue="buttons" style={{display: "grid", gap: 24, justifyItems: "start"}}>
            <PillTabBar {...args} defaultValue={undefined}>
                {TOOLS.slice(0, 4).map(([value, label, Icon]) => (
                    <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                ))}
            </PillTabBar>
            {TOOLS.slice(0, 4).map(([value, label]) => (
                <TabPanel key={value} value={value} className="body-md text-text-secondary">
                    {label} panel — arrow keys move between tabs, Enter or Space activates.
                </TabPanel>
            ))}
        </Tabs>
    ),
};

/**
 * A vertical bar inside `<Tabs>`: a column of tabs with panels. ↑ / ↓ move along it and it says it's vertical, as it
 * does on its own (inside `<Tabs>` it used to keep the root's horizontal axis, so ↑ / ↓ did nothing).
 */
export const VerticalWithPanels: Story = {
    name: "Vertical with Panels",
    parameters: {
        // A tab at rest paints its icon and label in surface-transparent-primary-action-50 (Figma). Over the bar's
        // own tinted tray that measures 3.82:1, under the 4.5:1 axe wants — a design decision flagged to Tej
        // 2026-09-14, not a bug to patch in a story. Hover lifts the ink to primary-contrast, and active to text-primary.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    render: () => (
        <Tabs defaultValue="buttons" style={{display: "flex", gap: 24, alignItems: "flex-start"}}>
            <PillTabBar orientation="vertical" layout="inline" size="sm" aria-label="Sections">
                {TOOLS.slice(0, 4).map(([value, label, Icon]) => <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>)}
            </PillTabBar>
            {TOOLS.slice(0, 4).map(([value, label]) => (
                <TabPanel key={value} value={value} className="body-md text-text-secondary">{label} panel</TabPanel>
            ))}
        </Tabs>
    ),
    play: async ({canvas}) => {
        const list = canvas.getByRole("tablist", {name: "Sections"});
        await expect(list).toHaveAttribute("aria-orientation", "vertical");
        await userEvent.tab();
        await expect(document.activeElement).toBe(canvas.getByRole("tab", {name: "Buttons"}));
        await userEvent.keyboard("{ArrowDown}");
        await expect(document.activeElement, "↓ moves down the column").toBe(canvas.getByRole("tab", {name: "Navigation"}));
        await userEvent.keyboard("{ArrowUp}");
        await expect(document.activeElement, "↑ moves back up").toBe(canvas.getByRole("tab", {name: "Buttons"}));
        await userEvent.keyboard("{ArrowDown}{Enter}");
        await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Navigation panel");
    },
};

function ControlledExample() {
    const [value, setValue] = useState<TabValue>("tabs");
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <PillTabBar value={value} onValueChange={setValue}>
                {TOOLS.slice(0, 5).map(([v, label, Icon]) => (
                    <PillTab key={v} value={v} icon={Icon}>{label}</PillTab>
                ))}
            </PillTabBar>
            <span className="body-sm text-text-secondary">value: {String(value)}</span>
        </div>
    );
}

export const Controlled: Story = {
    render: () => <ControlledExample />,
};

export const DisabledTab: Story = {
    render: (args) => (
        <PillTabBar {...args}>
            {TOOLS.slice(0, 5).map(([value, label, Icon], i) => (
                <PillTab key={value} value={value} icon={Icon} disabled={i === 2}>{label}</PillTab>
            ))}
        </PillTabBar>
    ),
};

/** The bar floats over content — the mist shadow and backdrop blur are for this. */
export const OverContent: Story = {
    parameters: {layout: "fullscreen"},
    render: (args) => (
        <div style={{position: "relative", padding: 24, height: 320, overflow: "hidden"}} className="bg-surface-elevation-0">
            <div style={{position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, padding: 24, paddingTop: 80}}>
                {Array.from({length: 18}).map((_, i) => (
                    <div key={i} className="rounded-md bg-primary-action" style={{height: 64, opacity: 0.15 + (i % 5) * 0.15}} />
                ))}
            </div>
            <div style={{position: "relative"}}>
                <PillTabBar {...args}>
                    {TOOLS.map(([value, label, Icon]) => (
                        <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                    ))}
                </PillTabBar>
            </div>
        </div>
    ),
};

/** Figma's bar plus every size, in both label modes. */
export const Matrix: Story = {
    parameters: {
        layout: "fullscreen",
        // Same rest-state tint as Vertical: surface-transparent-primary-action-50 over the tray measures 3.82:1, the
        // documented Figma design (flagged to Tej 2026-09-14), and this matrix exhibits the rest tabs on purpose.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {(["active", "always"] as const).map((labels) => (
                <section key={labels}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>labels = {labels}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "grid", gap: 24, justifyItems: "start", overflowX: "auto"}}>
                        {(["lg", "md", "sm", "xs"] as const).map((size) => (
                            <PillTabBar key={size} size={size} labels={labels} defaultValue="buttons">
                                {(labels === "active" ? TOOLS : TOOLS.slice(0, 6)).map(([value, label, Icon]) => (
                                    <PillTab key={value} value={value} icon={Icon}>{label}</PillTab>
                                ))}
                            </PillTabBar>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    ),
};
