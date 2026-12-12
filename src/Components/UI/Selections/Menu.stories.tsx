import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, fireEvent, userEvent, waitFor, within} from 'storybook/test';
import {CaretDownIcon, DotsThreeIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {IconButton} from '../IconButton/IconButton';
import {Menu, MenuSurface} from './Menu';
import {MenuItem, MenuItemGroup, type MenuItemSize} from './MenuItem';

const SIZES: MenuItemSize[] = ["sm", "md", "lg", "display"];
const MARKETS = ["Open Markets", "Closed Markets", "Live Markets", "Settled Markets", "Politics", "Sports", "Entertainment"];

const meta: Meta<typeof Menu> = {
    title: "Components/Universal/Selections, Dropdown, & Menu/Menu",
    component: Menu,
    args: {
        size: "sm",
        type: "single",
        side: "bottom",
        align: "start",
        modal: false,
        generic: false,
    },
    argTypes: {
        size: {control: "select", options: SIZES},
        generic: {control: "boolean"},
        type: {control: "select", options: ["single", "checkbox", "radio"]},
        side: {control: "select", options: ["top", "bottom", "left", "right"]},
        align: {control: "select", options: ["start", "center", "end"]},
        modal: {control: "boolean"},
        trigger: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => (
        <Menu {...args} trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Markets</Button>}>
            <MenuItem onSelect={() => console.log("open")}>Open Markets</MenuItem>
            <MenuItem onSelect={() => console.log("closed")}>Closed Markets</MenuItem>
            <MenuItem onSelect={() => console.log("live")}>Live Markets</MenuItem>
            <MenuItem disabled>Settled Markets</MenuItem>
        </Menu>
    ),
};

export default meta;

type Story = StoryObj<typeof Menu>;

/** A Base UI Menu: plain action items fire `onSelect` and close the menu. */
export const Playground: Story = {};

function CheckboxExample() {
    const [picked, setPicked] = useState<string[]>(["Open Markets"]);
    const toggle = (name: string) => (on: boolean) => setPicked((prev) => (on ? [...prev, name] : prev.filter((p) => p !== name)));
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Menu type="checkbox" trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Filter</Button>}>
                {MARKETS.slice(0, 4).map((name) => (
                    <MenuItem key={name} selected={picked.includes(name)} onSelectedChange={toggle(name)}>
                        {name}
                    </MenuItem>
                ))}
            </Menu>
            <span className="body-sm text-text-secondary">picked: {picked.join(", ") || "—"}</span>
        </div>
    );
}

/** `type="checkbox"` items are Base UI `Menu.CheckboxItem`s: the menu stays open while you toggle them. */
export const CheckboxItems: Story = {
    render: () => <CheckboxExample />,
};

function RadioExample() {
    const [sort, setSort] = useState("volume");
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Menu trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Sort</Button>}>
                <MenuItemGroup type="radio" value={sort} onValueChange={setSort}>
                    <MenuItem value="volume">Volume</MenuItem>
                    <MenuItem value="newest">Newest</MenuItem>
                    <MenuItem value="closing">Closing soon</MenuItem>
                </MenuItemGroup>
            </Menu>
            <span className="body-sm text-text-secondary">sort: {sort}</span>
        </div>
    );
}

/** A `MenuItemGroup` inside a Menu becomes a Base UI `Menu.RadioGroup`. `type="single"` shows a trailing check instead. */
export const RadioGroup: Story = {
    render: () => <RadioExample />,
};

export const IconTrigger: Story = {
    render: (args) => (
        <Menu {...args} trigger={<IconButton hierarchy="tertiary" icon={DotsThreeIcon} aria-label="More Actions" tooltip={false} />}>
            <MenuItem onSelect={() => console.log("rename")}>Rename</MenuItem>
            <MenuItem onSelect={() => console.log("duplicate")}>Duplicate</MenuItem>
            <MenuItem onSelect={() => console.log("archive")}>Archive</MenuItem>
        </Menu>
    ),
};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 16, flexWrap: "wrap"}}>
            {SIZES.map((size) => (
                <Menu key={size} {...args} size={size} trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>{size}</Button>}>
                    {MARKETS.slice(0, 4).map((name) => (
                        <MenuItem key={name}>{name}</MenuItem>
                    ))}
                </Menu>
            ))}
        </div>
    ),
};

/** The Figma Menu frame: the surface inline with its search bar and checkbox rows. Typing filters the rows. */
export const Surface: StoryObj<typeof MenuSurface> = {
    render: () => (
        <MenuSurface size="sm" search="Search markets...">
            {MARKETS.map((name) => (
                <MenuItem key={name}>{name}</MenuItem>
            ))}
        </MenuSurface>
    ),
};

/**
 * `generic` puts the popup on the NEUTRAL surface — `surface-elevation-1`
 * over `stroke-neutral-subtle` — instead of the branded one.
 *
 * The default is themed (`surface-primary-elevation-1` over `stroke-subtle`),
 * which is right on a themed panel and wrong on a neutral one: a green popup
 * opening out of a neutral card is the brand tint sneaking back in through a
 * component nobody thought to re-read. The rule is to follow the surface the
 * menu opens out of — a generic menu in a generic dialog, a themed one in a
 * themed dialog.
 *
 * Shown side by side because the difference is the whole point and neither
 * one means anything alone. Open both.
 */
export const Generic: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "flex", gap: 40, padding: 24, alignItems: "flex-start", flexWrap: "wrap"}}>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>Themed (default)</h2>
                <Menu trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Markets</Button>}>
                    {MARKETS.slice(0, 4).map((name) => (
                        <MenuItem key={name}>{name}</MenuItem>
                    ))}
                </Menu>
            </section>
            <section>
                <h2 className="header-md-semibold" style={{marginBottom: 12}}>Generic</h2>
                <Menu generic trigger={<Button hierarchy="secondary" generic trailingIcon={CaretDownIcon}>Markets</Button>}>
                    {MARKETS.slice(0, 4).map((name) => (
                        <MenuItem key={name}>{name}</MenuItem>
                    ))}
                </Menu>
            </section>
        </div>
    ),
};

/** The same two on the inline surface, where you can see both at once without opening anything. */
export const GenericSurface: StoryObj<typeof MenuSurface> = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "flex", gap: 40, padding: 24, alignItems: "flex-start", flexWrap: "wrap"}}>
            {[false, true].map((generic) => (
                <section key={String(generic)}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>
                        {generic ? "Generic" : "Themed (default)"}
                    </h2>
                    <MenuSurface generic={generic} size="sm">
                        {MARKETS.slice(0, 5).map((name, i) => (
                            <MenuItem key={name} defaultSelected={i === 1}>
                                {name}
                            </MenuItem>
                        ))}
                    </MenuSurface>
                </section>
            ))}
        </div>
    ),
};

/** The surface at every size, exactly as drawn in Figma. */
export const Matrix: StoryObj<typeof MenuSurface> = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "flex", gap: 40, padding: 24, alignItems: "flex-start", flexWrap: "wrap"}}>
            {SIZES.map((size) => (
                <section key={size}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <MenuSurface size={size} search="Search markets..." searchLabel={`Search markets, ${size}`}>
                        {MARKETS.map((name, i) => (
                            <MenuItem key={name} defaultSelected={i === 2}>
                                {name}
                            </MenuItem>
                        ))}
                    </MenuSurface>
                </section>
            ))}
        </div>
    ),
};

/* ── A menu cut short ──────────────────────────────────────────────────── */

const HOURS = Array.from({length: 24}, (_, hour) => ({value: String(hour), label: `${hour % 12 === 0 ? 12 : hour % 12}:00 ${hour < 12 ? "AM" : "PM"}`}));

/**
 * A frame of its own, so the menu has a known room: two fifths of the way down a 640 tall page.
 *
 * These stories end with their menu OPEN, and one axe rule is off for them, `aria-hidden-focus`: Base UI puts focus
 * guards around an open popup (empty `aria-hidden` spans with `tabindex="0"` that hand focus on), and nothing ever rests
 * there. They are Base UI's, an artefact of the exhibit, as in Dropdown's long-list stories (flagged to Tej 2026-12-08).
 */
const menuFrame = {
    layout: "fullscreen",
    docs: {story: {inline: false, height: 640}},
    a11y: {config: {rules: [{id: "aria-hidden-focus", enabled: false}]}},
} as const;

/**
 * The same, for a long menu left open after a CLICK, with no row highlighted. A second rule is off for these alone,
 * `scrollable-region-focusable`: axe wants a scroller to hold something in the tab order, and a menu holds none by
 * design (its rows are reached by the arrow keys, and Tab closes it). Every row is reached that way, brought into view
 * as it is: the story Long Menu, Every Row by Keys proves it, and passes the rule once a row is highlighted. Every Menu
 * long enough to scroll has always met this; these are the first stories to show one (flagged to Tej 2026-12-09).
 */
const openByClickFrame = {
    ...menuFrame,
    a11y: {
        config: {
            rules: [
                {id: "aria-hidden-focus", enabled: false},
                {id: "scrollable-region-focusable", enabled: false},
            ],
        },
    },
} as const;

/**
 * Opens the story's menu and waits for its opening motion, which scales it. Returns the menu's list of rows: it is what
 * scrolls, inside the surface.
 */
async function openMenu(canvasElement: HTMLElement) {
    const trigger = canvasElement.querySelector<HTMLElement>("[aria-haspopup]")!;
    await userEvent.click(trigger);
    await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("true"));
    return settledList();
}

/** The open menu's list, once its opening motion is over. */
async function settledList() {
    const popup = await waitFor(() => {
        const found = document.querySelector<HTMLElement>('[data-slot="menu"]');
        expect(found).not.toBeNull();
        return found!;
    });
    await waitFor(() => {
        const style = getComputedStyle(popup);
        expect(style.opacity).toBe("1");
        expect(style.scale === "none" || style.scale === "1").toBe(true);
    });
    return popup.querySelector<HTMLElement>("[data-menu-list]")!;
}

/** How far the checked row's middle is from the list's middle, in pixels: 0 is dead centre. */
function checkedOffCentre(list: HTMLElement) {
    const checked = list.querySelector<HTMLElement>("[data-on]");
    if (checked === null) return Infinity;
    const row = checked.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    return Math.abs(row.top + row.height / 2 - (box.top + box.height / 2));
}

/** True when `row` is inside the list's own box. */
function inView(list: HTMLElement, row: HTMLElement | null) {
    if (row === null) return false;
    const r = row.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    return r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
}

/** Which of the list's edges fade: the ones with rows hidden behind them, and only those. */
function fades(list: HTMLElement) {
    return {top: list.dataset.fadeTop === "true", bottom: list.dataset.fadeBottom === "true"};
}

function HourMenu({chosen, radio = false}: {chosen: number; radio?: boolean}) {
    const [value, setValue] = useState(String(chosen));
    const rows = HOURS.map((hour) => (
        <MenuItem key={hour.value} value={hour.value} selected={radio ? undefined : value === hour.value} onSelect={() => setValue(hour.value)}>
            {hour.label}
        </MenuItem>
    ));
    return (
        <div style={{position: "fixed", left: 24, top: "40%"}}>
            <Menu trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Hour</Button>}>
                {radio ? (
                    <MenuItemGroup type="radio" value={value} onValueChange={setValue} aria-label="Hour">
                        {rows}
                    </MenuItemGroup>
                ) : (
                    rows
                )}
            </Menu>
        </div>
    );
}

/**
 * ★ A menu cut short opens on its checked row, in its MIDDLE, as a Dropdown's list does (Tej's pick "Fix in Drydock",
 * 2026-12-09: in Dock's Text Style menu on an iPhone the checked row was below the fold). Base UI's Menu brings nothing
 * into view, so a menu used to open at its top whatever was checked. Its edges fade where rows are hidden behind them
 * (his pick "Add the Fade", the same day). The rows scroll in a list inside the surface; the surface never scrolls.
 */
export const LongMenu: Story = {
    name: "Long Menu, Checked Row in View",
    parameters: openByClickFrame,
    render: () => <HourMenu chosen={15} />,
    play: async ({canvasElement}) => {
        const list = await openMenu(canvasElement);
        // This story's case: the menu is cut to the room under its trigger, and its list scrolls.
        await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 40);
        await expect(list.parentElement!.scrollHeight).toBeLessThanOrEqual(list.parentElement!.clientHeight + 1);
        // 3:00 PM is the sixteenth row: past the fold, so the menu had to open scrolled to it, in its middle.
        await waitFor(() => expect(checkedOffCentre(list)).toBeLessThan(2));
        // Hours are hidden above and below it, so both edges fade.
        await expect(list.scrollTop).toBeGreaterThan(40);
        await expect(list.scrollTop + list.clientHeight).toBeLessThan(list.scrollHeight - 40);
        await waitFor(() => expect(fades(list)).toEqual({top: true, bottom: true}));
    },
};

/** The moment the reader scrolls, the menu is theirs: scrolled to the first hour, it stays there. Only its foot fades. */
export const LongMenuReaderScrolls: Story = {
    name: "Long Menu, the Reader Scrolls",
    parameters: openByClickFrame,
    render: () => <HourMenu chosen={15} />,
    play: async ({canvasElement}) => {
        const list = await openMenu(canvasElement);
        await waitFor(() => expect(checkedOffCentre(list)).toBeLessThan(2));
        fireEvent.wheel(list, {deltaY: -400});
        list.scrollTop = 0;
        await new Promise((done) => setTimeout(done, 400));
        await expect(list.scrollTop).toBeLessThan(1);
        await waitFor(() => expect(fades(list)).toEqual({top: false, bottom: true}));
    },
};

/**
 * Near the end of the menu the checked row sits as near the middle as the menu allows: the menu is at its end. Hours
 * are hidden above it and none below, so only the top edge fades.
 */
export const LongMenuNearTheEnd: Story = {
    name: "Long Menu, Checked Near the End",
    parameters: openByClickFrame,
    render: () => <HourMenu chosen={23} radio />,
    play: async ({canvasElement}) => {
        const list = await openMenu(canvasElement);
        await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 40);
        // A radio row works the same as a selected one: 11:00 PM, the last row, is in view at the menu's end.
        await waitFor(() => expect(inView(list, list.querySelector("[data-on]"))).toBe(true));
        await waitFor(() => expect(list.scrollTop + list.clientHeight).toBeGreaterThan(list.scrollHeight - 2));
        await waitFor(() => expect(fades(list)).toEqual({top: true, bottom: false}));
    },
};

/** A menu that isn't cut short has nothing to scroll: it opens as it always did, whatever is checked, and nothing fades. */
export const ShortMenu: Story = {
    name: "Short Menu, Nothing Moves",
    parameters: menuFrame,
    render: () => <RadioExample />,
    play: async ({canvasElement}) => {
        const list = await openMenu(canvasElement);
        await expect(list.scrollHeight).toBeLessThanOrEqual(list.clientHeight + 1);
        await new Promise((done) => setTimeout(done, 400));
        await expect(list.scrollTop).toBe(0);
        await expect(fades(list)).toEqual({top: false, bottom: false});
    },
};

/**
 * Opened from the keyboard, a menu puts focus on its first row (the WAI-ARIA menu button pattern), and that row is where
 * the reader is: the menu stays at its top, with the focused row in view. The checked row is an arrow key away.
 */
export const LongMenuFromTheKeyboard: Story = {
    name: "Long Menu, Opened From the Keyboard",
    parameters: menuFrame,
    render: () => <HourMenu chosen={15} />,
    play: async ({canvasElement}) => {
        const trigger = canvasElement.querySelector<HTMLElement>("[aria-haspopup]")!;
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("true"));
        const list = await settledList();
        await new Promise((done) => setTimeout(done, 500));
        const focused = document.activeElement as HTMLElement;
        await expect(list.contains(focused)).toBe(true);
        await expect(inView(list, focused)).toBe(true);
    },
};

/**
 * Opened by a click, a menu is still the keyboard's: ↓ / ↑ / Home / End move along every row, each brought into view
 * as it is reached (Base UI's), and clear of the fade (`scroll-py-5xl`). This is what makes axe's
 * `scrollable-region-focusable` a misreading for the stories above that end open (see `openByClickFrame`).
 */
export const LongMenuEveryRowByKeys: Story = {
    name: "Long Menu, Every Row by Keys",
    parameters: menuFrame,
    render: () => <HourMenu chosen={15} />,
    play: async ({canvasElement}) => {
        const list = await openMenu(canvasElement);
        await waitFor(() => expect(checkedOffCentre(list)).toBeLessThan(2));
        // The hour rows carry `selected`, so they are `menuitemradio`s.
        const rows = [...list.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
        await expect(rows).toHaveLength(HOURS.length);
        await userEvent.keyboard("{End}");
        await waitFor(() => expect(document.activeElement).toBe(rows.at(-1)));
        await waitFor(() => expect(inView(list, rows.at(-1)!)).toBe(true));
        await userEvent.keyboard("{Home}");
        await waitFor(() => expect(document.activeElement).toBe(rows[0]));
        await waitFor(() => expect(inView(list, rows[0])).toBe(true));
        await userEvent.keyboard("{ArrowDown}{ArrowDown}");
        await waitFor(() => expect(document.activeElement).toBe(rows[2]));
        await expect(inView(list, rows[2])).toBe(true);
    },
};

/* ── Which row is current ──────────────────────────────────────────────── */

const VIEWS = [
    {value: "board", label: "Board"},
    {value: "list", label: "List"},
    {value: "calendar", label: "Calendar"},
];

function SelectedRowsExample() {
    const [view, setView] = useState("board");
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start", padding: 24}}>
            <Menu trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>View</Button>}>
                {VIEWS.map((option) => (
                    <MenuItem key={option.value} value={option.value} selected={view === option.value} onSelect={() => setView(option.value)}>
                        {option.label}
                    </MenuItem>
                ))}
            </Menu>
            <span className="body-sm text-text-secondary">view: {view}</span>
        </div>
    );
}

/**
 * Plain rows given `selected` (the trailing check) are one of a set, and say so: each is a `menuitemradio` with
 * `aria-checked`, so a screen reader hears which one is current. They still close the menu when picked, by a click or
 * by the keys. The story ends with the menu open, for axe to check the rows.
 */
export const SelectedRows: Story = {
    name: "Selected Rows Say Which Is Current",
    parameters: menuFrame,
    render: () => <SelectedRowsExample />,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        const trigger = canvas.getByRole("button", {name: "View"});
        await userEvent.click(trigger);
        await body.findByRole("menu");
        await expect(body.getAllByRole("menuitemradio")).toHaveLength(3);
        await expect(body.getByRole("menuitemradio", {name: "Board"})).toHaveAttribute("aria-checked", "true");
        await expect(body.getByRole("menuitemradio", {name: "List"})).toHaveAttribute("aria-checked", "false");
        // A click picks and closes.
        await userEvent.click(body.getByRole("menuitemradio", {name: "List"}));
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        await expect(canvas.getByText("view: list")).toBeVisible();
        // So do the keys: the first row has focus, ↓ ↓ reaches Calendar, Enter picks it.
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(body.getByRole("menuitemradio", {name: "Board"})).toHaveFocus());
        await userEvent.keyboard("{ArrowDown}{ArrowDown}");
        await waitFor(() => expect(body.getByRole("menuitemradio", {name: "Calendar"})).toHaveFocus());
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        await expect(canvas.getByText("view: calendar")).toBeVisible();
        await userEvent.click(trigger);
        await waitFor(() => expect(body.getByRole("menuitemradio", {name: "Calendar"})).toHaveAttribute("aria-checked", "true"));
        await expect(body.getByRole("menuitemradio", {name: "Board"})).toHaveAttribute("aria-checked", "false");
    },
};

const SORTS = [
    {value: "volume", label: "Volume"},
    {value: "newest", label: "Newest"},
    {value: "closing", label: "Closing soon"},
];

function GroupedOnSelectExample() {
    const [sort, setSort] = useState("volume");
    const [picked, setPicked] = useState("none");
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Menu trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Sort</Button>}>
                <MenuItemGroup type="radio" value={sort} onValueChange={setSort} aria-label="Sort">
                    {SORTS.map((option) => (
                        <MenuItem key={option.value} value={option.value} onSelect={() => setPicked(option.value)}>
                            {option.label}
                        </MenuItem>
                    ))}
                </MenuItemGroup>
            </Menu>
            <span className="body-sm text-text-secondary">sort: {sort} · last onSelect: {picked}</span>
        </div>
    );
}

/** In a `MenuItemGroup`, a row's own `onSelect` fires when the group's value becomes the row's, as well as the group's `onValueChange`. */
export const GroupedRowOnSelect: Story = {
    name: "Grouped Row's onSelect",
    render: () => <GroupedOnSelectExample />,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        const trigger = canvas.getByRole("button", {name: "Sort"});
        await userEvent.click(trigger);
        await userEvent.click(await body.findByRole("menuitemradio", {name: "Newest"}));
        await waitFor(() => expect(canvas.getByText("sort: newest · last onSelect: newest")).toBeVisible());
        // By the keys too: ↓ to Closing soon, Space picks it.
        await userEvent.keyboard("{ArrowDown}");
        await waitFor(() => expect(body.getByRole("menuitemradio", {name: "Closing soon"})).toHaveFocus());
        await userEvent.keyboard(" ");
        await waitFor(() => expect(canvas.getByText("sort: closing · last onSelect: closing")).toBeVisible());
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        // Gone, exit motion and all, before axe runs (Base UI's focus guards stay while it closes).
        await waitFor(() => expect(canvasElement.ownerDocument.querySelector("[data-base-ui-focus-guard]")).toBeNull());
    },
};
