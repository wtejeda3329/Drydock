import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor} from 'storybook/test';
import {Card, CardTitle} from '../Card/Card';
import {DailyLine, type DailyLinePoint} from './DailyLine';

/** A steady, made-up month: the same every run, so the stories and their checks never drift. */
function month(days: number, base: number, swing: number): DailyLinePoint[] {
    const start = Date.UTC(2026, 10, 2);
    return Array.from({length: days}, (_, i) => {
        const weekend = new Date(start + i * 86_400_000).getUTCDay() % 6 === 0;
        const value = Math.round(base + swing * Math.sin(i / 3) + i * (swing / days) - (weekend ? swing * 0.6 : 0));
        return {day: new Date(start + i * 86_400_000).toISOString().slice(0, 10), value: Math.max(0, value)};
    });
}

const VISITS = month(30, 48, 14);

const meta: Meta<typeof DailyLine> = {
    title: "Components/Universal/Charts/Daily Line",
    component: DailyLine,
    args: {
        points: VISITS,
        label: "Visits by day",
        height: 180,
        generic: false,
    },
    argTypes: {
        points: {control: false},
        format: {control: false},
        height: {control: {type: "number", min: 120, max: 320, step: 10}},
        generic: {control: "boolean"},
    },
    render: (args) => (
        <div style={{width: 640}}>
            <DailyLine {...args} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof DailyLine>;

/** Thirty days of visits: the line, its wash, gridlines at 0, half and a round top, and the last day's value at the end. */
export const Playground: Story = {};

/** A week: the first, middle and last days are labelled, whatever the length. */
export const Week: Story = {
    args: {points: VISITS.slice(-7), label: "Visits, last 7 days"},
};

/** `format` sets how a value reads everywhere it shows: the axis, the readout, the end label. */
export const Formatted: Story = {
    args: {
        points: month(30, 1800, 600).map((p) => ({...p, value: p.value * 100})),
        label: "Money in by day",
        format: (n: number) => `$${Math.round(n / 100).toLocaleString()}`,
    },
};

/** `generic`: the line in neutral ink instead of the brand's action colour, for internal and text-heavy pages. */
export const Generic: Story = {
    args: {generic: true},
};

/** No data yet says so, rather than drawing an empty frame. */
export const Empty: Story = {
    args: {points: [], label: "Visits by day"},
};

/**
 * The chart is one tab stop. ← → step through the days (Home / End jump, Escape clears), the readout follows, and a
 * screen reader hears each day as it lands. Every value is also in a visually hidden table.
 */
export const Keyboard: Story = {
    args: {points: VISITS.slice(-7), label: "Visits, last 7 days"},
    play: async ({canvas, args}) => {
        const chart = canvas.getByRole("group", {name: /Visits, last 7 days/});
        chart.focus();
        await userEvent.keyboard("{End}");
        const last = args.points[args.points.length - 1]!;
        const live = chart.parentElement!.querySelector('[aria-live="polite"]')!;
        await waitFor(() => expect(live.textContent).toContain(String(last.value)));
        await userEvent.keyboard("{ArrowLeft}");
        const before = args.points[args.points.length - 2]!;
        await waitFor(() => expect(live.textContent).toContain(String(before.value)));
        await expect(canvas.getByRole("table", {hidden: true}).querySelectorAll("tbody tr").length).toBe(7);
    },
};

/** The day labels under the line: direct children of the axis group (the tick labels are inside their own groups). */
const dayLabels = (root: HTMLElement) => [...root.querySelectorAll("svg > g > text")].map((t) => t.textContent);
/** The y axis's tick labels, bottom to top. */
const tickLabels = (root: HTMLElement) => [...root.querySelectorAll("svg > g > g > text")].map((t) => t.textContent ?? "");

/**
 * Two days: each labelled once. The first, middle and last of two are the first day twice and the last, and the
 * first was drawn twice (and React warned of two children with one key). Not in the sidebar.
 */
export const TwoDays: Story = {
    tags: ["!dev", "!autodocs"],
    args: {
        points: [
            {day: "2026-12-01", value: 12},
            {day: "2026-12-02", value: 18},
        ],
        label: "Visits, last 2 days",
    },
    play: async ({canvasElement}) => {
        await waitFor(() => expect(canvasElement.querySelector("svg")).not.toBeNull());
        const labels = dayLabels(canvasElement);
        await expect(labels, "one label per day").toHaveLength(2);
        await expect(new Set(labels).size, "no day twice").toBe(2);
    },
};

/**
 * Small counts read in whole numbers on every tick. A top of 5, 7 or 9 put "2.5 visits" on the middle tick; the top
 * now goes up to the next even number instead. Not in the sidebar.
 */
export const SmallCounts: Story = {
    tags: ["!dev", "!autodocs"],
    render: (args) => (
        <div style={{display: "grid", gap: 24, width: 640}}>
            {[5, 7, 9].map((most) => (
                <DailyLine key={most} {...args} label={`At most ${most} visits`} points={[{day: "2026-12-01", value: 1}, {day: "2026-12-02", value: most}, {day: "2026-12-03", value: 2}]} />
            ))}
        </div>
    ),
    play: async ({canvasElement}) => {
        await waitFor(() => expect(canvasElement.querySelectorAll("svg")).toHaveLength(3));
        for (const chart of canvasElement.querySelectorAll<HTMLElement>('[role="group"]')) {
            const ticks = tickLabels(chart);
            await expect(ticks, `${chart.getAttribute("aria-label")}: three ticks`).toHaveLength(3);
            for (const tick of ticks) await expect(Number.isInteger(Number(tick)), `${chart.getAttribute("aria-label")}: "${tick}" is whole`).toBe(true);
        }
    },
};

/** On a dashboard: a neutral panel with its title over the days. */
export const InACard: Story = {
    render: (args) => (
        <div style={{width: 640}}>
            <Card tint="neutral" elevated={false}>
                <CardTitle>Visits by Day</CardTitle>
                <DailyLine {...args} />
            </Card>
        </div>
    ),
};
