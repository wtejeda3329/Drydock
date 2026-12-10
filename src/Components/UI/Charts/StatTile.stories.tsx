import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, fn, userEvent} from 'storybook/test';
import {StatTile} from './StatTile';

const meta: Meta<typeof StatTile> = {
    title: "Components/Universal/Charts/Stat Tile",
    component: StatTile,
    args: {
        label: "Live Customers",
        value: "128",
        change: "+4",
        goodWhen: "up",
        note: "6 started, 2 ended",
        generic: false,
    },
    argTypes: {
        label: {control: "text"},
        value: {control: "text"},
        change: {control: "text"},
        goodWhen: {control: "inline-radio", options: ["up", "down"]},
        note: {control: "text"},
        generic: {control: "boolean"},
        onClick: {control: false},
        render: {control: false},
    },
    render: (args) => (
        <div style={{width: 280}}>
            <StatTile {...args} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof StatTile>;

/** A headline number, what it moved by against the period before, and a quiet note. */
export const Playground: Story = {};

/**
 * The change says which way AND whether that is good: the arrow from its sign, the colour from `goodWhen`. Fewer
 * refunds is good news, so a refund count passes `goodWhen="down"`. A figure that didn't move is ink, and a tile with
 * nothing fair to compare against (the first week) leaves the change out.
 */
export const Changes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 16, gridTemplateColumns: "repeat(3, 240px)"}}>
            <StatTile {...args} label="Visits" value="1,284" change="+18%" note="against the 7 days before" />
            <StatTile {...args} label="Visits" value="902" change="−12%" note="against the 7 days before" />
            <StatTile {...args} label="Refunds" value="3" change="−2" goodWhen="down" note="against the 7 days before" />
            <StatTile {...args} label="Refunds" value="7" change="+2" goodWhen="down" note="against the 7 days before" />
            <StatTile {...args} label="City Requests" value="14" change="No change" note="against the 7 days before" />
            <StatTile {...args} label="Downloads" value="312" change={null} note="first week out" />
        </div>
    ),
};

/**
 * The worst case for the change's colours: light mode, Lyfeboat, on a tinted section (the Tinted and Generic board's).
 * The ARROW carries green or red and the figure is ink: as text, light mode's status colours fell under 4.5:1 here
 * (green 3.8–4.3:1, red ~3.5:1), and Lyfeboat's red failed even on a plain surface (4.38:1). An arrow is a graphic
 * and needs 3:1. Axe checks the text; the test checks which part carries the colour (Tej, 2026-12-10).
 */
export const OnATintInLight: Story = {
    globals: {theme: "light", brand: "lyfeboat"},
    render: (args) => (
        <div className="bg-surface-elevation-1">
            <div className="bg-surface-transparent-secondary-action-10 p-xl" style={{display: "grid", gap: 16, gridTemplateColumns: "repeat(3, 240px)"}}>
                <StatTile {...args} label="Visits" value="1,284" change="+18%" note="against the 7 days before" />
                <StatTile {...args} label="Visits" value="902" change="−12%" note="against the 7 days before" />
                <StatTile {...args} label="Refunds" value="7" change="+2" goodWhen="down" note="against the 7 days before" />
                <StatTile {...args} generic label="Live Customers" value="128" change="+4" note="6 started, 2 ended" />
                <StatTile {...args} generic label="Refunds" value="3" change="−2" goodWhen="down" note="against the 7 days before" />
                <StatTile {...args} label="City Requests" value="14" change="No change" note="against the 7 days before" />
            </div>
        </div>
    ),
    play: async ({canvasElement}) => {
        // What each token resolves to here, read from probes painted with them.
        const ink = (token: string) => {
            const probe = document.createElement("span");
            probe.style.color = `var(--dd-${token})`;
            canvasElement.firstElementChild!.appendChild(probe);
            const c = getComputedStyle(probe).color;
            probe.remove();
            return c;
        };
        const [green, red, primary, secondary] = ["status-success", "status-error", "text-primary", "text-secondary"].map(ink);
        const arrows = Array.from(canvasElement.querySelectorAll<SVGElement>("[data-change-arrow]"));
        const look = arrows.map((a) => [getComputedStyle(a).color, getComputedStyle(a.parentElement!).color]);
        await expect(look).toEqual([
            [green, primary], // +18%, up is good
            [red, primary], // −12%
            [red, primary], // +2 refunds, down is good
            [green, primary], // generic: the same colours
            [green, primary], // −2 refunds
            [secondary, secondary], // No change: a dash in text-secondary
        ]);
    },
};

/** A row of four, the way a dashboard opens: one size, one height, the grid deciding the width. */
export const HeadlineRow: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 16, gridTemplateColumns: "repeat(4, minmax(0, 1fr))", width: 1040}}>
            <StatTile {...args} label="Live Customers" value="128" change="+4" note="6 started, 2 ended" />
            <StatTile {...args} label="Visits" value="1,284" change="+18%" note="against the 7 days before" />
            <StatTile {...args} label="Checkout Conversion" value="3.2%" change="+0.4 pts" note="41 paid of 1,284 visits" />
            <StatTile {...args} label="City Requests" value="14" change="No change" note="3 cities lead" />
        </div>
    ),
};

/**
 * With `onClick` the tile is a button: it drills into what the number counts. It takes Card's hover (the hairline
 * brightens, the fill lifts) and the brand focus ring, and Enter or Space opens it.
 */
export const Interactive: Story = {
    args: {onClick: fn()},
    play: async ({canvas, args}) => {
        const tile = canvas.getByRole("button", {name: /Live Customers/});
        await userEvent.click(tile);
        await expect(args.onClick).toHaveBeenCalledTimes(1);
        tile.focus();
        await userEvent.keyboard("{Enter}");
        await expect(args.onClick).toHaveBeenCalledTimes(2);
    },
};

/** `render={<a href="…" />}` makes it a link — a real one, keeping the link role — for a drill-down on another page. */
export const AsLink: Story = {
    args: {render: <a href="#analytics" />},
    play: async ({canvas}) => {
        const link = canvas.getByRole("link", {name: /Live Customers/});
        await expect(link.getAttribute("href")).toBe("#analytics");
    },
};

/** `generic`: Card's neutral panel instead of the brand glass, for internal tools and text-heavy pages. */
export const Generic: Story = {
    args: {generic: true, onClick: fn()},
};

/** Every state in both tints. `data-hover` paints the hover state statically, as in every Drydock matrix. */
export const Matrix: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 16, gridTemplateColumns: "repeat(3, 240px)"}}>
            {[false, true].map((generic) => (
                <div key={String(generic)} style={{display: "contents"}}>
                    <StatTile {...args} generic={generic} label={generic ? "Generic, static" : "Static"} />
                    <StatTile {...args} generic={generic} label={generic ? "Generic, button" : "Button"} onClick={() => {}} />
                    <StatTile {...args} generic={generic} label={generic ? "Generic, hover" : "Hover"} onClick={() => {}} data-hover="" />
                </div>
            ))}
        </div>
    ),
};
