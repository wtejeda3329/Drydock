import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, fireEvent, userEvent, waitFor} from 'storybook/test';
import {TagIcon} from '@phosphor-icons/react';
import {Dropdown, type DropdownOption, type DropdownSize, type DropdownValue} from './Dropdown';

const SIZES: DropdownSize[] = ["sm", "md", "lg", "display"];
const OPTIONS: DropdownOption[] = [
    {value: "open", label: "Open Markets"},
    {value: "closed", label: "Closed Markets"},
    {value: "live", label: "Live Markets"},
    {value: "settled", label: "Settled Markets"},
    {value: "politics", label: "Politics"},
    {value: "sports", label: "Sports"},
    {value: "entertainment", label: "Entertainment", disabled: true},
];
const width = (size: DropdownSize) => (size === "display" ? 420 : 247);

const meta: Meta<typeof Dropdown> = {
    title: "Components/Universal/Selections, Dropdown, & Menu/Dropdown",
    component: Dropdown,
    args: {
        size: "sm",
        label: "Category",
        placeholder: "Open Markets",
        options: OPTIONS,
        multiple: false,
        searchable: false,
        type: "single",
        disabled: false,
        genericMenu: false,
    },
    argTypes: {
        genericMenu: {control: "boolean"},
        required: {control: "boolean"},
        error: {control: "text"},
        invalid: {control: "boolean"},
        size: {control: "select", options: SIZES},
        type: {control: "select", options: ["single", "radio"]},
        multiple: {control: "boolean"},
        searchable: {control: "boolean"},
        disabled: {control: "boolean"},
        label: {control: "text"},
        tooltip: {control: "text"},
        helper: {control: "text"},
        placeholder: {control: "text"},
        options: {control: false},
        icon: {control: false},
        triggerProps: {control: false},
        onValueChange: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => (
        <div style={{width: width(args.size ?? "sm")}}>
            <Dropdown {...args} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof Dropdown>;

export const Playground: Story = {};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, justifyItems: "start"}}>
            {SIZES.map((size) => (
                <div key={size} style={{width: width(size)}}>
                    <Dropdown {...args} size={size} />
                </div>
            ))}
        </div>
    ),
};

/** Default · Hover · Single-Value · Multi-Value · Active. Hover and Active are rendered statically via `triggerProps`. */
export const States: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, width: 247}}>
            <Dropdown {...args} />
            <Dropdown {...args} triggerProps={{"data-hover": ""} as never} />
            <Dropdown {...args} defaultValue="open" />
            <Dropdown {...args} multiple defaultValue={["open", "live", "sports"]} />
            <Dropdown {...args} triggerProps={{"data-popup-open": ""} as never} />
        </div>
    ),
};

/** `multiple` turns the rows into checkboxes, keeps the popup open while picking, and shows "N Selected". */
export const Multiple: Story = {
    args: {multiple: true, defaultValue: ["open", "live"]},
};

/** `searchable` puts the Search Bar at the top of the popup; typing filters the options. */
export const Searchable: Story = {
    args: {searchable: true, searchPlaceholder: "Search markets...", multiple: true},
};

/** `type="radio"` swaps the trailing check for a leading radio glyph. */
export const Radio: Story = {
    args: {type: "radio", defaultValue: "live"},
};

export const LabelTooltipAndIcon: Story = {
    args: {tooltip: "Markets are grouped by their category.", icon: TagIcon, helper: "Pick the category to browse."},
};

function ControlledExample() {
    const [value, setValue] = useState<DropdownValue>(null);
    const [picked, setPicked] = useState<DropdownValue>([]);
    return (
        <div style={{display: "grid", gap: 24, width: 247}}>
            <Dropdown label="Category" options={OPTIONS} value={value} onValueChange={setValue} placeholder="Open Markets" />
            <span className="body-sm text-text-secondary">value: {JSON.stringify(value)}</span>
            <Dropdown label="Categories" options={OPTIONS} multiple searchable searchPlaceholder="Search markets..." value={picked} onValueChange={setPicked} placeholder="Open Markets" />
            <span className="body-sm text-text-secondary">picked: {JSON.stringify(picked)}</span>
        </div>
    );
}

/** `value` / `onValueChange` — a string (or `null`) for single, a `string[]` for `multiple`. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** A narrow trigger with longer options: the menu is at least the trigger's width and grows to fit them — never clipped at the trigger's edge. */
export const NarrowTrigger: Story = {
    name: "Narrow Trigger, Long Options",
    render: () => (
        // In a row the trigger is only as wide as its value, as in a toolbar.
        <div style={{display: "flex", minHeight: 280}}>
            <div>
            <Dropdown
                generic
                size="sm"
                aria-label="Inbox"
                defaultValue="all"
                options={[
                    {value: "all", label: "All Inboxes"},
                    {value: "home", label: "home@personal.example"},
                    {value: "work", label: "team@business.example"},
                    {value: "hello", label: "hello@business.example"},
                ]}
            />
            </div>
        </div>
    ),
};

export const Disabled: Story = {
    args: {disabled: true, defaultValue: "open"},
};

/** The complete Figma set — 5 states × 4 sizes. Active is a real open popup. */
export const Matrix: Story = {
    parameters: {
        layout: "fullscreen",
        // The matrix forces one searchable popup open per size, so four identical search landmarks sit on the page at
        // once. An app never does that — a dropdown opens one popup at a time — so the duplicate landmarks are an
        // artefact of the exhibit, not a defect (axe landmark-unique, 2026-09-14).
        a11y: {config: {rules: [{id: 'landmark-unique', enabled: false}]}},
    },
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {SIZES.map((size) => (
                <section key={size}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "grid", gridTemplateColumns: `100px ${width(size)}px`, rowGap: 24, columnGap: 16, alignItems: "start", width: "fit-content", paddingBottom: 420}}>
                        <span className="body-sm text-text-tertiary">Default</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} />
                        <span className="body-sm text-text-tertiary">Hover</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} triggerProps={{"data-hover": ""} as never} />
                        <span className="body-sm text-text-tertiary">Single-Value</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} defaultValue="open" />
                        <span className="body-sm text-text-tertiary">Multi-Value</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} multiple defaultValue={["open", "live", "sports"]} />
                        <span className="body-sm text-text-tertiary">Active</span>
                        <Dropdown size={size} label="Category" placeholder="Open Markets" options={OPTIONS} multiple searchable searchPlaceholder="Search markets..." defaultValue={["live"]} defaultOpen />
                    </div>
                </section>
            ))}
        </div>
    ),
};

/**
 * `genericMenu` puts the POPUP on the neutral surface while the trigger is
 * unchanged — `surface-elevation-1` over `stroke-neutral-subtle` instead of
 * the branded fill.
 *
 * It is named for the half it changes. A Dropdown is two surfaces, and only
 * the popup is wrong when it opens out of a neutral dialog: a green menu
 * over a grey card is the brand tint arriving somewhere nobody asked it to.
 *
 * Open both to see it.
 */
export const GenericMenu: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "flex", gap: 40, padding: 24, alignItems: "flex-start", flexWrap: "wrap"}}>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>Themed popup (default)</h2>
                <Dropdown size="sm" label="Category" placeholder="Open Markets" options={OPTIONS} />
            </section>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>Generic popup</h2>
                <Dropdown genericMenu size="sm" label="Category" placeholder="Open Markets" options={OPTIONS} />
            </section>
        </div>
    ),
};

const COUNTRIES: DropdownOption[] = [
    {value: "de", label: "Germany", keywords: ["Deutschland"]},
    {value: "gb", label: "United Kingdom", keywords: ["UK", "Britain", "England"]},
    {value: "tr", label: "Türkiye", keywords: ["Turkey"]},
    {value: "us", label: "United States", keywords: ["USA", "US", "America"]},
];

/**
 * Two things a searchable Dropdown does for someone typing their country:
 *
 * - **Enter takes the match.** The first match is highlighted as you type, so
 *   "germ" + Enter picks Germany — no ArrowDown first.
 * - **`keywords` are searched, never shown.** "Turkey" finds Türkiye and "USA"
 *   finds United States, and the rows read cleanly instead of carrying the
 *   alias in brackets. Search ignores case and accents ("turkiye" works too).
 */
export const SearchKeywords: Story = {
    render: () => {
        const [country, setCountry] = useState<DropdownValue>(null);
        return (
            <div style={{width: 360}}>
                <Dropdown label="Country" options={COUNTRIES} searchable searchPlaceholder="Search countries..." placeholder="Choose a country" value={country} onValueChange={setCountry} />
            </div>
        );
    },
};

/* ── Long lists ────────────────────────────────────────────────────────── */

const HOURS: DropdownOption[] = Array.from({length: 24}, (_, hour) => ({
    value: String(hour),
    label: `${hour % 12 === 0 ? 12 : hour % 12}:00 ${hour < 12 ? "AM" : "PM"}`,
}));

/**
 * A trigger pinned to an edge of the screen has to be framed to be seen in the docs: its own page there.
 *
 * These stories end with their popup OPEN, so the accessibility pass reads the open list. One rule is off for them:
 * `aria-hidden-focus`. Around an open Select popup Base UI puts focus guards — empty `aria-hidden` spans with
 * `tabindex="0"` that hand focus on the moment it reaches them, so Tab leaves the popup the right way. axe reads a
 * focusable hidden element; nothing ever rests there. They are Base UI's, not this component's, and every other rule
 * still runs on the open popup (flagged to Tej 2026-12-08).
 */
const listFrame = {
    layout: "fullscreen",
    docs: {story: {inline: false, height: 640}},
    a11y: {config: {rules: [{id: "aria-hidden-focus", enabled: false}]}},
} as const;

/** The gap between trigger and popup, and how far the popup keeps from the screen's edge (Dropdown.tsx). */
const GAP = 8;
const EDGE = 12;

/**
 * Opens the story's dropdown and reads what it did: where the popup sits against its trigger, how tall its list is,
 * and what room there was on each side. Waits for the popup's opening motion, which scales it.
 */
async function openAndMeasure(canvasElement: HTMLElement, which?: HTMLElement) {
    const trigger = which ?? canvasElement.querySelector<HTMLElement>("[aria-haspopup]")!;
    await userEvent.click(trigger);
    await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("true"));
    // A closed Select keeps its popup in the page, hidden: the open one is the one this trigger controls.
    const listId = trigger.getAttribute("aria-controls");
    const owned = listId ? document.getElementById(listId)?.closest<HTMLElement>('[data-slot="dropdown"]') : null;
    const popup = owned ?? [...document.querySelectorAll<HTMLElement>('[data-slot="dropdown"]')].find((el) => el.getClientRects().length > 0)!;
    await waitFor(() => {
        const style = getComputedStyle(popup);
        expect(style.opacity).toBe("1");
        expect(style.scale === "none" || style.scale === "1").toBe(true);
    });
    const list = popup.querySelector<HTMLElement>('[role="listbox"]') ?? popup;
    const t = trigger.getBoundingClientRect();
    const p = popup.getBoundingClientRect();
    const cap = parseFloat(getComputedStyle(list).maxHeight);
    // What the popup would be with all the room in the world: everything but the list, plus the list up to its cap.
    const natural = p.height - list.clientHeight + Math.min(list.scrollHeight, cap);
    return {
        trigger: t,
        popup: p,
        list,
        cap,
        natural,
        under: window.innerHeight - t.bottom - GAP - EDGE,
        over: t.top - GAP - EDGE,
        isUnder: p.top >= t.bottom - 1,
        isOver: p.bottom <= t.top + 1,
        // Under or over, the popup starts where the trigger does. Beside it, it would start where the trigger ends.
        beside: p.left >= t.right - 1 || p.right <= t.left + 1,
    };
}

/** What eight rows and a half come to in this list, measured off its own first two rows. */
function eightAndAHalfRows(list: HTMLElement) {
    const [first, second] = [...list.querySelectorAll<HTMLElement>('[role="option"]')].map((row) => row.getBoundingClientRect());
    const pitch = second.top - first.top;
    return 8 * pitch + first.height / 2;
}

/** True when the chosen row is inside the list's own box: the list opened scrolled to it. */
function chosenIsInView(list: HTMLElement) {
    const chosen = list.querySelector<HTMLElement>("[data-on]");
    if (chosen === null) return false;
    const row = chosen.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    return row.top >= box.top - 1 && row.bottom <= box.bottom + 1;
}

/** How far the chosen row's middle is from the list's middle, in pixels: 0 is dead centre. */
function chosenOffCentre(list: HTMLElement) {
    const chosen = list.querySelector<HTMLElement>("[data-on]");
    if (chosen === null) return Infinity;
    const row = chosen.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    return Math.abs(row.top + row.height / 2 - (box.top + box.height / 2));
}

/** Which of the list's edges fade: the ones with options hidden behind them, and only those. */
function fades(list: HTMLElement) {
    return {top: list.dataset.fadeTop === "true", bottom: list.dataset.fadeBottom === "true"};
}

/**
 * A long list is a short scroller. Under its trigger it shows about eight rows and a half — the half row says there
 * is more — and opens on what is chosen, in the MIDDLE of the list, so there are options to see on both sides of it.
 * An edge with options hidden behind it fades. It is never as tall as the window (Tej, 2026-12-08).
 */
export const LongList: Story = {
    parameters: listFrame,
    render: () => (
        <div style={{padding: 24, width: 247 + 48, minHeight: 560}}>
            <Dropdown label="Hour" options={HOURS} defaultValue="15" />
        </div>
    ),
    play: async ({canvasElement}) => {
        const m = await openAndMeasure(canvasElement);
        // This story's case: the list fits under the trigger, with room to spare.
        await expect(m.natural).toBeLessThan(m.under - 16);
        await expect(m.isUnder).toBe(true);
        await expect(m.beside).toBe(false);
        // Capped, and so it scrolls; the cap is the list's whole height here.
        await expect(m.list.clientHeight).toBeLessThanOrEqual(m.cap + 0.5);
        await expect(Math.abs(m.list.clientHeight - m.cap)).toBeLessThan(1);
        await expect(m.list.scrollHeight).toBeGreaterThan(m.list.clientHeight);
        // Counted in rows: eight whole ones with their gaps, and half of the ninth.
        await expect(Math.abs(m.list.clientHeight - eightAndAHalfRows(m.list))).toBeLessThan(1.5);
        // 3:00 PM is the sixteenth row: past the fold, so the list had to open scrolled to it — and it opens in the
        // middle of the list, not on its last row.
        await waitFor(() => expect(chosenOffCentre(m.list)).toBeLessThan(2));
        // Hours are hidden above and below it, so both edges fade.
        await waitFor(() => expect(fades(m.list)).toEqual({top: true, bottom: true}));
    },
};

/** Every size shows the same count: the cap follows the size's own rows and the gap between them. */
export const LongListSizes: Story = {
    name: "Long List, Every Size",
    parameters: listFrame,
    render: () => (
        <div style={{padding: 24, display: "grid", gap: 24, width: 420 + 48, minHeight: 760}}>
            {SIZES.map((size) => (
                <Dropdown key={size} size={size} aria-label={`Hour, ${size}`} options={HOURS} defaultValue="3" />
            ))}
        </div>
    ),
    play: async ({canvasElement}) => {
        for (const trigger of canvasElement.querySelectorAll<HTMLElement>("[aria-haspopup]")) {
            const m = await openAndMeasure(canvasElement, trigger);
            // Wherever it opened, its list is its cap or the room it had, and the cap is eight rows and a half.
            await expect(Math.abs(m.cap - eightAndAHalfRows(m.list))).toBeLessThan(1.5);
            await expect(m.list.clientHeight).toBeLessThanOrEqual(m.cap + 0.5);
            await expect(m.beside).toBe(false);
            // 3:00 AM is the fourth row. In a full list that is too near the top to sit in the middle, so the list
            // stays at its start; a list cut to the room is short enough to centre it. Either way it is in view.
            await waitFor(() => expect(chosenIsInView(m.list)).toBe(true));
            await waitFor(() => expect(chosenOffCentre(m.list) < 2 || m.list.scrollTop < 1).toBe(true));
            // An edge fades only with options hidden behind it: the bottom always here, the top only if the list moved.
            await waitFor(() => expect(fades(m.list)).toEqual({top: m.list.scrollTop > 1, bottom: true}));
            await userEvent.keyboard("{Escape}");
            await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("false"));
        }
    },
};

/** With no room under the trigger the same list opens over it. It still doesn't open beside it. */
export const LongListOverItsTrigger: Story = {
    name: "Long List, No Room Under",
    parameters: listFrame,
    render: () => (
        <div style={{position: "fixed", left: 24, bottom: 24, width: 247}}>
            <Dropdown aria-label="Hour" options={HOURS} defaultValue="15" />
        </div>
    ),
    play: async ({canvasElement}) => {
        const m = await openAndMeasure(canvasElement);
        // This story's case: it can't fit under, and fits over with room to spare.
        await expect(m.natural).toBeGreaterThan(m.under + 16);
        await expect(m.natural).toBeLessThan(m.over - 16);
        await expect(m.isOver).toBe(true);
        await expect(m.beside).toBe(false);
        await expect(Math.abs(m.list.clientHeight - m.cap)).toBeLessThan(1);
        // Over its trigger too, it opens on what is chosen, in the middle.
        await waitFor(() => expect(chosenOffCentre(m.list)).toBeLessThan(2));
    },
};

/**
 * With room on neither side the popup takes the roomier of the two, is as tall as that room, and the list scrolls
 * inside it. It used to fall to the side here, where "the room" is the whole window: a list of hours opened beside
 * its field, as tall as the screen. Display rows are used so that a list of eight rows and a half is taller than half
 * of an ordinary window.
 */
export const LongListRoomOnNeitherSide: Story = {
    name: "Long List, Room on Neither Side",
    parameters: listFrame,
    render: () => (
        // Two fifths of the way down: under is the roomier side, by a clear margin.
        <div style={{position: "fixed", left: 24, top: "40%", width: 320}}>
            <Dropdown size="display" aria-label="Hour" options={HOURS} defaultValue="22" />
        </div>
    ),
    play: async ({canvasElement}) => {
        const m = await openAndMeasure(canvasElement);
        // This story's case: it fits neither under nor over, and under has clearly more room.
        await expect(m.natural).toBeGreaterThan(m.under + 16);
        await expect(m.natural).toBeGreaterThan(m.over + 16);
        await expect(m.under).toBeGreaterThan(m.over + 16);
        await expect(m.isUnder).toBe(true);
        await expect(m.beside).toBe(false);
        // As tall as the room there is, and no taller: it ends at the screen's edge less the usual margin.
        await expect(m.popup.bottom).toBeLessThanOrEqual(window.innerHeight - EDGE + 1);
        await expect(Math.abs(m.popup.height - m.under)).toBeLessThan(8);
        await expect(m.list.clientHeight).toBeLessThan(m.cap);
        await expect(m.list.scrollHeight).toBeGreaterThan(m.list.clientHeight);
        // 10:00 PM is the twenty-third row of twenty-four. The list was brought to it at its full height and then cut
        // to the room: it is still in view. It is too near the end to sit in the middle, so the list is at its end:
        // hours are hidden above, none below, and only the top edge fades.
        await waitFor(() => expect(chosenIsInView(m.list)).toBe(true));
        await waitFor(() => expect(m.list.scrollTop + m.list.clientHeight).toBeGreaterThan(m.list.scrollHeight - 2));
        await waitFor(() => expect(fades(m.list)).toEqual({top: true, bottom: false}));
    },
};

/**
 * The room can change after a list has opened: on a phone a list opened while the keyboard is leaving is fitted to
 * the half screen above the keyboard, and is given the whole screen half a second later (measured in real Safari,
 * 2026-12-08: 545 ms, past the popup's first moments). A list nobody has touched has no place of its own to keep, so
 * what is chosen goes back to its middle. Once the reader has moved it, a change of room leaves it where they put it.
 *
 * Here the trigger is moved to stand in for the keyboard: no key, wheel, touch or press is sent until the reader's turn.
 */
export const LongListRoomChanges: Story = {
    name: "Long List, the Room Changes",
    parameters: listFrame,
    render: () => (
        <div data-moves style={{position: "fixed", left: 24, top: "40%", width: 320}}>
            <Dropdown size="display" aria-label="Hour" options={HOURS} defaultValue="12" />
        </div>
    ),
    play: async ({canvasElement}) => {
        const slow = {timeout: 4000};
        const moves = canvasElement.querySelector<HTMLElement>("[data-moves]")!;
        const m = await openAndMeasure(canvasElement);
        // This story's case to start with: room on neither side, so the list is cut short, with noon in its middle.
        await expect(m.list.clientHeight).toBeLessThan(m.cap - 40);
        await waitFor(() => expect(chosenOffCentre(m.list)).toBeLessThan(2));
        const short = m.list.clientHeight;
        // Well past the popup's first moments, and with nothing pressed, the room under the trigger grows.
        await new Promise((done) => setTimeout(done, 700));
        moves.style.top = "24px";
        await waitFor(() => expect(m.list.clientHeight).toBeGreaterThan(short + 40), slow);
        // The list grew downward from where it was: left alone, noon would sit above the middle by half of what it grew.
        await waitFor(() => expect(chosenOffCentre(m.list)).toBeLessThan(2), slow);
        const tall = m.list.clientHeight;
        // The reader's turn: they scroll to the first hour. The list is theirs now.
        fireEvent.wheel(m.list, {deltaY: -400});
        m.list.scrollTop = 0;
        await waitFor(() => expect(fades(m.list)).toEqual({top: false, bottom: true}));
        // The room shrinks again: the list is cut short, and stays on the first hour.
        moves.style.top = "40%";
        await waitFor(() => expect(m.list.clientHeight).toBeLessThan(tall - 40), slow);
        await new Promise((done) => setTimeout(done, 300));
        await expect(m.list.scrollTop).toBeLessThan(1);
        await expect(chosenIsInView(m.list)).toBe(false);
    },
};

/** `searchable`: the search bar stays pinned and the cap is the list's, so it shows as many rows as a plain one. */
export const LongListSearchable: Story = {
    name: "Long List, Searchable",
    parameters: listFrame,
    render: () => (
        <div style={{padding: 24, width: 247 + 48, minHeight: 620}}>
            <Dropdown label="Hour" options={HOURS} defaultValue="15" searchable searchPlaceholder="Search hours..." />
        </div>
    ),
    play: async ({canvasElement}) => {
        const m = await openAndMeasure(canvasElement);
        await expect(m.isUnder).toBe(true);
        await expect(m.beside).toBe(false);
        await expect(Math.abs(m.list.clientHeight - m.cap)).toBeLessThan(1);
        // The search bar is above the list, inside the popup, and not part of what scrolls.
        const search = document.querySelector<HTMLElement>('[data-slot="dropdown"] [role="search"]')!;
        await expect(search.getBoundingClientRect().bottom).toBeLessThanOrEqual(m.list.getBoundingClientRect().top + 1);
    },
};

/**
 * A popup opened BESIDE its trigger (`popupSide`) is a panel its caller sizes: no cap on its list. The typeface
 * picker in the Builder is one.
 */
export const BesideItsTrigger: Story = {
    name: "Beside Its Trigger: No Cap",
    parameters: listFrame,
    render: () => (
        <div style={{position: "fixed", left: 24, top: 24, width: 120}}>
            <Dropdown aria-label="Hour" options={HOURS} defaultValue="15" popupSide="right" menuClassName="h-[80vh]" />
        </div>
    ),
    play: async ({canvasElement}) => {
        const m = await openAndMeasure(canvasElement);
        await expect(m.beside).toBe(true);
        await expect(getComputedStyle(m.list).maxHeight).toBe("none");
    },
};

