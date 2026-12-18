import type {Meta, StoryObj} from '@storybook/react-vite';
import {Fragment} from 'react';
import {BellIcon} from '@phosphor-icons/react';
import {expect, within} from 'storybook/test';
import {IconButton} from '../IconButton/IconButton';
import {Badge} from './Badge';

const row = {display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap"} as const;
const TONES = ["brand", "strong", "neutral", "success", "warning", "error"] as const;

const meta: Meta<typeof Badge> = {
    title: "Components/Universal/Badge",
    component: Badge,
    args: {children: "Draft", tone: "brand", size: "md", generic: false},
    argTypes: {
        tone: {control: "select", options: TONES},
        size: {control: "inline-radio", options: ["sm", "md"]},
        generic: {control: "boolean"},
        children: {control: "text"},
    },
};

export default meta;

type Story = StoryObj<typeof Badge>;

/** A small label that says something about what it sits on. It's read, never pressed. */
export const Playground: Story = {};

export const Tones: Story = {
    render: (args) => (
        <div style={row}>
            <Badge {...args} tone="brand">Beta</Badge>
            <Badge {...args} tone="strong">New</Badge>
            <Badge {...args} tone="neutral">Draft</Badge>
            <Badge {...args} tone="success">Live</Badge>
            <Badge {...args} tone="warning">Expiring</Badge>
            <Badge {...args} tone="error">Offline</Badge>
        </div>
    ),
};

/** A count caps at `max` ("99+"), and a count of 0 shows nothing. */
export const Counts: Story = {
    render: (args) => (
        <div style={row}>
            <Badge {...args} tone="strong" count={3} label="3 unread" />
            <Badge {...args} tone="strong" count={42} label="42 unread" />
            <Badge {...args} tone="strong" count={120} label="120 unread" />
            <Badge {...args} tone="strong" count={0} label="No unread" />
            <span className="body-xs text-text-tertiary">(a count of 0 renders nothing)</span>
        </div>
    ),
};

/** A dot: something is new. It has no text, so its `label` is what a screen reader says. */
export const Dots: Story = {
    render: (args) => (
        <div style={row}>
            {TONES.map((tone) => (
                <Badge key={tone} {...args} tone={tone} dot label="New" />
            ))}
        </div>
    ),
};

/**
 * On a control: the badge sits over the button's corner, and the count goes into the button's own name too, because a
 * screen reader reads the button, not the badge beside it.
 */
export const OnAControl: Story = {
    render: (args) => (
        <div style={row}>
            <span className="relative inline-flex">
                <IconButton icon={BellIcon} aria-label="Notifications, 3 unread" hierarchy="tertiary" circle />
                <Badge {...args} tone="strong" size="sm" count={3} aria-hidden className="pointer-events-none absolute -end-3xs -top-3xs" />
            </span>
            <span className="relative inline-flex">
                <IconButton icon={BellIcon} aria-label="Notifications, new" hierarchy="tertiary" circle />
                <Badge {...args} tone="strong" size="sm" dot aria-hidden className="pointer-events-none absolute end-xs top-xs" />
            </span>
        </div>
    ),
};

/** Beside a title or in a row of a list. */
export const InContext: Story = {
    render: (args) => (
        <div className="flex w-[360px] flex-col gap-density-sm">
            <div className="flex items-center gap-xs">
                <span className="header-lg-semibold text-text-primary">Fleet Dashboard</span>
                <Badge {...args} tone="brand" size="sm">Beta</Badge>
            </div>
            {([["Boston router", "success", "Online"], ["Lisbon router", "error", "Offline"], ["Tokyo router", "warning", "Updating"]] as const).map(([name, tone, status]) => (
                <div key={name} className="flex items-center justify-between border-b border-stroke-subtle py-density-xs">
                    <span className="body-md text-text-primary">{name}</span>
                    <Badge {...args} tone={tone} size="sm">{status}</Badge>
                </div>
            ))}
        </div>
    ),
};

/** Neutral brand tones for internal tools and text-heavy pages. Status tones keep their colour: it's their meaning. */
export const Generic: Story = {...Tones, args: {generic: true}};

/** Code-first: until Badge has a Figma set, this is its reference. */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "auto repeat(6, auto)", gap: 16, alignItems: "center", justifyItems: "start"}}>
            <span />
            {TONES.map((tone) => (
                <span key={tone} className="body-xs text-text-tertiary">{tone}</span>
            ))}
            {(["sm", "md"] as const).map((size) =>
                [false, true].map((generic) => (
                    <Fragment key={`${size}-${generic}`}>
                        <span className="body-xs text-text-tertiary">{size} · {generic ? "generic" : "tinted"}</span>
                        {TONES.map((tone) => (
                            <span key={tone} style={row}>
                                <Badge tone={tone} size={size} generic={generic}>Label</Badge>
                                <Badge tone={tone} size={size} generic={generic} count={8} />
                                <Badge tone={tone} size={size} generic={generic} dot label="New" />
                            </span>
                        ))}
                    </Fragment>
                )),
            )}
        </div>
    ),
};

/** What a screen reader hears: the label, never the bare number. */
export const Semantics: Story = {
    render: () => <Badge tone="strong" count={120} label="120 unread messages" />,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByText("99+")).toHaveAttribute("aria-hidden", "true");
        await expect(canvas.getByText("120 unread messages")).toHaveClass("sr-only");
    },
};
