import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, within} from 'storybook/test';
import {ClassicTab} from './ClassicTab';
import {ClassicTabBar} from './ClassicTabBar';
import {PillTab} from './PillTab';
import {SegmentedControl} from './SegmentedControl';
import {TabPanel, Tabs, type TabValue} from './Tabs';

const TABS = ["Trending", "Latest", "Following", "Saved", "Drafts", "Archive", "Mentions", "Replies", "Likes", "Media", "Polls", "Live"];

const meta: Meta<typeof ClassicTabBar> = {
    title: "Components/Universal/Tabs/ClassicTabBar",
    component: ClassicTabBar,
    parameters: {layout: "fullscreen"},
    args: {
        size: "sm",
        align: "center",
        defaultValue: "Trending",
        activateOnFocus: false,
    },
    argTypes: {
        size: {control: "select", options: ["lg", "md", "sm"]},
        align: {control: "select", options: ["center", "start"]},
        filled: {control: "boolean"},
        activateOnFocus: {control: "boolean"},
        value: {control: false},
        onValueChange: {control: false},
    },
    render: (args) => (
        <ClassicTabBar {...args}>
            {TABS.map((t) => (
                <ClassicTab key={t} value={t}>{t}</ClassicTab>
            ))}
        </ClassicTabBar>
    ),
};

export default meta;

type Story = StoryObj<typeof ClassicTabBar>;

export const Playground: Story = {};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24}}>
            {(["sm", "md", "lg", "display"] as const).map((size) => (
                <ClassicTabBar key={size} {...args} size={size}>
                    {TABS.slice(0, 6).map((t) => (
                        <ClassicTab key={t} value={t}>{t}</ClassicTab>
                    ))}
                </ClassicTabBar>
            ))}
        </div>
    ),
};

/**
 * At Display the bar's sliding indicator carries the Brand Gradient instead
 * of a flat `primary-action`. Switch tabs to watch it slide — the gradient
 * travels with it rather than being repainted per tab.
 */
export const DisplaySize: Story = {
    render: (args) => (
        <ClassicTabBar {...args} size="display" defaultValue={TABS[0]}>
            {TABS.slice(0, 3).map((t) => (
                <ClassicTab key={t} value={t}>{t}</ClassicTab>
            ))}
        </ClassicTabBar>
    ),
};

/**
 * Plain (the default) sits on the page, flush with the content under it. `filled` is the Figma strip, for a bar that
 * runs edge to edge as its own band, here under a stand-in app header.
 */
export const PlainAndFilled: Story = {
    name: "Plain and Filled",
    args: {align: "start"},
    render: (args) => (
        <div style={{display: "grid", gap: 48}}>
            <div className="px-3xl">
                <ClassicTabBar {...args} aria-label="Plain tabs">
                    {TABS.slice(0, 5).map((t) => (
                        <ClassicTab key={t} value={t}>{t}</ClassicTab>
                    ))}
                </ClassicTabBar>
                <p className="body-sm text-text-secondary py-density-md">The first tab lines up with the content.</p>
            </div>
            <div>
                <div className="bg-surface-elevation-1 px-3xl py-density-md header-xl-semibold text-text-primary">App Header</div>
                <ClassicTabBar {...args} filled aria-label="Filled tabs">
                    {TABS.slice(0, 5).map((t) => (
                        <ClassicTab key={t} value={t}>{t}</ClassicTab>
                    ))}
                </ClassicTabBar>
            </div>
        </div>
    ),
    // The bar's name is the tab list's: `aria-label` used to land on the box around it, so the list went unnamed.
    play: async ({canvas}) => {
        for (const name of ["Plain tabs", "Filled tabs"]) {
            const list = canvas.getByRole("tablist", {name});
            await expect(within(list).getAllByRole("tab")).toHaveLength(5);
        }
    },
};

/** `align="start"` left-aligns the tab group; Figma centres it. */
export const AlignStart: Story = {
    args: {align: "start"},
    render: (args) => (
        <ClassicTabBar {...args}>
            {TABS.slice(0, 5).map((t) => (
                <ClassicTab key={t} value={t}>{t}</ClassicTab>
            ))}
        </ClassicTabBar>
    ),
};

/** Inside `<Tabs>` the bar drives `TabPanel`s. */
export const WithPanels: Story = {
    render: (args) => (
        <Tabs defaultValue="Trending">
            <ClassicTabBar {...args} defaultValue={undefined}>
                {TABS.slice(0, 4).map((t) => (
                    <ClassicTab key={t} value={t}>{t}</ClassicTab>
                ))}
            </ClassicTabBar>
            {TABS.slice(0, 4).map((t) => (
                <TabPanel key={t} value={t} className="body-md text-text-secondary" style={{padding: 24}}>
                    {t} panel — arrow keys move between tabs, Enter or Space activates.
                </TabPanel>
            ))}
        </Tabs>
    ),
};

function ControlledExample() {
    const [value, setValue] = useState<TabValue>("Latest");
    return (
        <div style={{display: "grid", gap: 12}}>
            <ClassicTabBar value={value} onValueChange={setValue}>
                {TABS.slice(0, 5).map((t) => (
                    <ClassicTab key={t} value={t}>{t}</ClassicTab>
                ))}
            </ClassicTabBar>
            <span className="body-sm text-text-secondary" style={{padding: "0 24px"}}>value: {String(value)}</span>
        </div>
    );
}

export const Controlled: Story = {
    render: () => <ControlledExample />,
};

export const DisabledTab: Story = {
    render: (args) => (
        <ClassicTabBar {...args}>
            {TABS.slice(0, 5).map((t, i) => (
                <ClassicTab key={t} value={t} disabled={i === 2}>{t}</ClassicTab>
            ))}
        </ClassicTabBar>
    ),
};

/** Figma's twelve-tab bar at every size. */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {(["sm", "md", "lg", "display"] as const).map((size) => (
                <section key={size}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <ClassicTabBar size={size} defaultValue="Trending">
                        {TABS.map((t) => (
                            <ClassicTab key={t} value={t}>{t}</ClassicTab>
                        ))}
                    </ClassicTabBar>
                </section>
            ))}
        </div>
    ),
};

/** The bar's own box (what `className` and `ref` reach): the element the story wraps in `data-bar`. */
const barIn = (canvasElement: HTMLElement, name: string) => canvasElement.querySelector<HTMLElement>(`[data-bar="${name}"] > *`)!;
/** What scrolls the bar sideways. */
const scrollerOf = (bar: HTMLElement) => [bar, ...bar.querySelectorAll<HTMLElement>("*")].find((el) => getComputedStyle(el).overflowX === "auto")!;

/**
 * Bars that aren't this page's tabs. A Segmented Control in a panel, or a picker beside the bar with its own value, is
 * its own value picker: it doesn't join the page's `<Tabs>`. (It used to: Base UI's root keeps one list of tabs, so the
 * panel's control replaced the page's tabs, and the page went blank.)
 */
export const OtherBarsUnderTabs: Story = {
    parameters: {
        // The Segmented Controls' resting segments paint their labels in surface-transparent-primary-action-50 (Figma):
        // 3.88:1 on the dark ground, under the 4.5:1 axe wants. A design decision flagged to Tej 2026-09-14 (see
        // SegmentedControl.stories), not a bug to patch in a story. What this story proves is which root each bar joins.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    render: () => (
        <Tabs defaultValue="Trending" style={{display: "grid", gap: 16}}>
            <div data-bar="feeds">
                <ClassicTabBar aria-label="Feeds" align="start">
                    {TABS.slice(0, 3).map((t) => <ClassicTab key={t} value={t}>{t}</ClassicTab>)}
                </ClassicTabBar>
            </div>
            <SegmentedControl aria-label="Sort" size="sm" elevated={false} defaultValue="new" className="w-fit">
                <PillTab value="new">New</PillTab>
                <PillTab value="top">Top</PillTab>
            </SegmentedControl>
            {TABS.slice(0, 3).map((t) => (
                <TabPanel key={t} value={t} style={{display: "grid", gap: 12, justifyItems: "start"}}>
                    <p className="body-md text-text-secondary">{t} panel</p>
                    <SegmentedControl aria-label={`${t} range`} size="sm" elevated={false}>
                        <PillTab value="day">Day</PillTab>
                        <PillTab value="week">Week</PillTab>
                    </SegmentedControl>
                </TabPanel>
            ))}
        </Tabs>
    ),
    play: async ({canvas, canvasElement}) => {
        const feeds = barIn(canvasElement, "feeds").querySelector<HTMLElement>("[role=tablist]")!;
        await expect(within(feeds).getAllByRole("tab")).toHaveLength(3);
        await expect(within(feeds).getByRole("tab", {name: "Trending"})).toHaveAttribute("aria-selected", "true");
        await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Trending panel");
        // The panel's own control picks its own value; the page stays on Trending.
        await userEvent.click(within(canvas.getByRole("tablist", {name: "Trending range"})).getByRole("tab", {name: "Week"}));
        await expect(within(canvas.getByRole("tablist", {name: "Trending range"})).getByRole("tab", {name: "Week"})).toHaveAttribute("aria-selected", "true");
        await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Trending panel");
        await expect(within(feeds).getAllByRole("tab")).toHaveLength(3);
        // So does a picker beside the bar that has a value of its own.
        await userEvent.click(within(canvas.getByRole("tablist", {name: "Sort"})).getByRole("tab", {name: "Top"}));
        await expect(within(canvas.getByRole("tablist", {name: "Sort"})).getByRole("tab", {name: "Top"})).toHaveAttribute("aria-selected", "true");
        await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Trending panel");
        // And the page's tabs still change the page.
        await userEvent.click(within(feeds).getByRole("tab", {name: "Latest"}));
        await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Latest panel");
        await expect(within(feeds).getByRole("tab", {name: "Latest"})).toHaveAttribute("aria-selected", "true");
    },
};

/**
 * Too wide for its box, centred (the default): the bar scrolls from its first tab to its last. Centring used to push
 * the row out on both sides, so on a phone the first tabs sat off the left edge where nothing could scroll to them.
 * A bar that fits is centred exactly as before.
 */
export const TooWideForItsBox: Story = {
    render: () => (
        <div style={{display: "grid", gap: 24}}>
            <div data-bar="too-wide" style={{width: 390}}>
                <ClassicTabBar aria-label="Too wide" size="md" defaultValue="Trending">
                    {TABS.slice(0, 7).map((t) => <ClassicTab key={t} value={t}>{t}</ClassicTab>)}
                </ClassicTabBar>
            </div>
            <div data-bar="fits" style={{width: 640}}>
                <ClassicTabBar aria-label="Fits" size="md" defaultValue="Trending">
                    {TABS.slice(0, 3).map((t) => <ClassicTab key={t} value={t}>{t}</ClassicTab>)}
                </ClassicTabBar>
            </div>
        </div>
    ),
    play: async ({canvasElement}) => {
        const wide = barIn(canvasElement, "too-wide");
        const tabs = wide.querySelectorAll("[role=tab]");
        const scroller = scrollerOf(wide);
        await expect(scroller.scrollWidth, "it overflows").toBeGreaterThan(scroller.clientWidth);
        scroller.scrollLeft = 0;
        await expect(tabs[0]!.getBoundingClientRect().left, "the first tab can be scrolled to").toBeGreaterThanOrEqual(wide.getBoundingClientRect().left - 0.5);
        scroller.scrollLeft = scroller.scrollWidth;
        await expect(tabs[tabs.length - 1]!.getBoundingClientRect().right, "the last tab can be scrolled to").toBeLessThanOrEqual(wide.getBoundingClientRect().right + 0.5);
        scroller.scrollLeft = 0;
        // A bar that fits sits in the middle of its box.
        const fits = barIn(canvasElement, "fits").getBoundingClientRect();
        const list = barIn(canvasElement, "fits").querySelector("[role=tablist]")!.getBoundingClientRect();
        await expect(Math.abs(list.left - fits.left - (fits.width - list.width) / 2), "centred").toBeLessThan(0.01);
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

/**
 * A focused tab's ring shows whole: above, below and at the bar's ends. The bar scrolls sideways, and a scroller clips
 * what spills out of it, so the ring used to be cut off on every side the tabs touch. The tabs and the bar's box (its
 * baseline, its fill) stay exactly where they were: the test measures both. And the room never reaches past the bar's
 * end, where it widened the page and a phone's page slid sideways (2026-12-11): the end's room is inside the scroller.
 */
export const FocusRingShows: Story = {
    render: () => (
        <div style={{display: "grid", gap: 32}}>
            <div data-bar="start">
                <ClassicTabBar aria-label="From the start" align="start" defaultValue="Trending">
                    {TABS.slice(0, 4).map((t) => <ClassicTab key={t} value={t}>{t}</ClassicTab>)}
                </ClassicTabBar>
            </div>
            <div data-bar="filled">
                <ClassicTabBar aria-label="Filled" align="start" filled defaultValue="Trending">
                    {TABS.slice(0, 4).map((t) => <ClassicTab key={t} value={t}>{t}</ClassicTab>)}
                </ClassicTabBar>
            </div>
            <div data-bar="centred">
                <ClassicTabBar aria-label="Centred" defaultValue="Trending">
                    {TABS.slice(0, 4).map((t) => <ClassicTab key={t} value={t}>{t}</ClassicTab>)}
                </ClassicTabBar>
            </div>
            <div data-bar="too-wide" style={{width: 300}}>
                <ClassicTabBar aria-label="Too wide" align="start" size="md" defaultValue="Trending">
                    {TABS.slice(0, 7).map((t) => <ClassicTab key={t} value={t}>{t}</ClassicTab>)}
                </ClassicTabBar>
            </div>
        </div>
    ),
    play: async ({canvasElement}) => {
        // The space token the filled strip pads its sides with, read off a probe.
        const probe = document.createElement("div");
        probe.style.paddingLeft = "var(--dd-space-3xl)";
        canvasElement.appendChild(probe);
        const gutter = parseFloat(getComputedStyle(probe).paddingLeft);
        probe.remove();
        for (const name of ["start", "filled", "centred", "too-wide"]) {
            const bar = barIn(canvasElement, name);
            const box = bar.getBoundingClientRect();
            const list = bar.querySelector("[role=tablist]")!.getBoundingClientRect();
            const first = bar.querySelector("[role=tab]")!.getBoundingClientRect();
            // Where everything sits: the tabs fill the bar's height over its 1px baseline, and start where they did.
            await expect(Math.abs(first.top - box.top), `${name}: tabs at the top of the bar`).toBeLessThan(0.01);
            await expect(Math.abs(box.bottom - 1 - first.bottom), `${name}: tabs on the baseline`).toBeLessThan(0.01);
            await expect(getComputedStyle(bar).borderBottomWidth, `${name}: the baseline is the bar's own`).toBe("1px");
            const expectedLeft = name === "centred" ? (box.width - list.width) / 2 : name === "filled" ? gutter : 0;
            await expect(Math.abs(first.left - box.left - expectedLeft), `${name}: the first tab's place`).toBeLessThan(0.01);
            // The ring's room overhangs the bar's start, never its end, so it widens nothing it touches.
            const scroller = (bar.firstElementChild as HTMLElement).getBoundingClientRect();
            await expect(getComputedStyle(bar.firstElementChild!).overflowX, `${name}: the bar's first child is its scroller`).toBe("auto");
            await expect(scroller.width, `${name}: the scroller spans the bar`).toBeGreaterThan(box.width - 1);
            await expect(scroller.right - box.right, `${name}: nothing past the bar's end`).toBeLessThan(0.01);
            // Tab onto the bar: its chosen tab takes focus, and its ring is whole.
            await userEvent.tab();
            const tab = bar.querySelector<HTMLElement>("[role=tab][aria-selected=true]")!;
            await expect(document.activeElement).toBe(tab);
            await expect(tab.matches(":focus-visible")).toBe(true);
            await expect(ringCuts(tab, bar), `${name}: the first tab's ring`).toEqual([]);
        }
        // At the far end of a bar that scrolls: the last tab, scrolled into view by its focus.
        await userEvent.keyboard("{End}");
        const wide = barIn(canvasElement, "too-wide");
        const last = [...wide.querySelectorAll<HTMLElement>("[role=tab]")].at(-1)!;
        await expect(document.activeElement).toBe(last);
        // It stops the ring's room short of the edge (outline 2 + offset 4), so its ring shows inside the bar: at least
        // that, and less than the pixel the end's room adds past it for a scroll's whole pixels.
        const endRoom = wide.getBoundingClientRect().right - last.getBoundingClientRect().right;
        await expect(endRoom >= 5.99 && endRoom < 8, `the ring's room short of the right edge (${endRoom})`).toBe(true);
        await expect(ringCuts(last, wide), "the last tab's ring").toEqual([]);
        // A tab a finger scrolled to the right edge, then focused from the keyboard: it's in view, so a focus alone
        // wouldn't scroll it, and the bar moves it clear of the edge by its ring's room.
        const scroller = wide.firstElementChild as HTMLElement;
        const fourth = wide.querySelectorAll<HTMLElement>("[role=tab]")[3]!;
        scroller.scrollLeft += fourth.getBoundingClientRect().right - wide.getBoundingClientRect().right;
        await expect(Math.abs(fourth.getBoundingClientRect().right - wide.getBoundingClientRect().right), "scrolled to the edge").toBeLessThan(1);
        fourth.focus();
        await new Promise((done) => setTimeout(done, 400));
        await expect(fourth.matches(":focus-visible")).toBe(true);
        await expect(Math.abs(wide.getBoundingClientRect().right - fourth.getBoundingClientRect().right - 6), "clear of the edge by its ring's room").toBeLessThan(1);
        await expect(ringCuts(fourth, wide), "its ring").toEqual([]);
        // The same at the start: a tab scrolled to the edge of what shows (the scroller's, 6px past the bar's start),
        // then focused from the keyboard, which scrolls it back clear of that edge by its ring's room.
        const second = wide.querySelectorAll<HTMLElement>("[role=tab]")[1]!;
        const shows = () => scroller.getBoundingClientRect().left;
        scroller.scrollLeft += second.getBoundingClientRect().left - shows();
        await expect(Math.abs(second.getBoundingClientRect().left - shows()), "scrolled to the start's edge").toBeLessThan(1);
        second.focus();
        await new Promise((done) => setTimeout(done, 400));
        await expect(Math.abs(second.getBoundingClientRect().left - shows() - 6), "clear of the start's edge by its ring's room").toBeLessThan(1);
        await expect(ringCuts(second, wide), "a tab's ring at the left edge").toEqual([]);
    },
};

/**
 * **Tabs that fill the bar never scroll it.** The ring's room at a bar's end is there only while the bar scrolls
 * anyway (Tej's pick "Room at the Start", 2026-12-11): a bar its tabs fill end to end (the docs site's Classic Tabs)
 * would otherwise scroll 6px for it, and slide under a swipe. Its last tab's ring is cut at the end instead.
 */
export const TabsFillTheBar: Story = {
    render: () => (
        <div data-bar="fills" style={{width: 480}}>
            <ClassicTabBar aria-label="Fills" align="start" size="md" listClassName="w-full" defaultValue="One">
                {["One", "Two", "Three"].map((t) => <ClassicTab key={t} value={t} className="flex-1">{t}</ClassicTab>)}
            </ClassicTabBar>
        </div>
    ),
    play: async ({canvasElement}) => {
        const bar = barIn(canvasElement, "fills");
        const scroller = bar.firstElementChild as HTMLElement;
        const firstLeft = bar.querySelector("[role=tab]")!.getBoundingClientRect().left;
        await new Promise((done) => setTimeout(done, 100));
        await expect(scroller.scrollWidth - scroller.clientWidth, "nothing to scroll").toBeLessThan(1);
        await userEvent.tab();
        await userEvent.keyboard("{End}");
        await new Promise((done) => setTimeout(done, 300));
        await expect(document.activeElement, "the last tab").toBe([...bar.querySelectorAll("[role=tab]")].at(-1));
        await expect(scroller.scrollLeft, "the bar didn't move").toBe(0);
        await expect(bar.querySelector("[role=tab]")!.getBoundingClientRect().left, "the tabs didn't move").toBe(firstLeft);
    },
};
