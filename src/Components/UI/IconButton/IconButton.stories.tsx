import type {Meta, StoryObj} from '@storybook/react-vite';
import {HeartIcon, PlusIcon, ShareNetworkIcon, TrashIcon} from '@phosphor-icons/react';
import {expect} from 'storybook/test';
import {IconButton} from './IconButton';

const row = {display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap"} as const;

const meta: Meta<typeof IconButton> = {
    title: "Components/Universal/Button/IconButton",
    component: IconButton,
    args: {
        icon: PlusIcon,
        "aria-label": "Add",
    },
    argTypes: {
        hierarchy: {control: "select", options: ["primary", "secondary", "tertiary"]},
        size: {control: "select", options: ["xl", "lg", "md", "sm", "xs", "2xs"]},
        circle: {control: "boolean"},
        destructive: {control: "boolean"},
        generic: {control: "boolean"},
        loading: {control: "boolean"},
        disabled: {control: "boolean"},
        icon: {control: false},
    },
};

export default meta;

type Story = StoryObj<typeof IconButton>;

export const Playground: Story = {};

export const Hierarchies: Story = {
    render: (args) => (
        <div style={row}>
            <IconButton {...args} hierarchy="primary" icon={HeartIcon} aria-label="Like" />
            <IconButton {...args} hierarchy="secondary" icon={ShareNetworkIcon} aria-label="Share" />
            <IconButton {...args} hierarchy="tertiary" icon={PlusIcon} aria-label="Add" />
        </div>
    ),
};

export const Sizes: Story = {
    render: (args) => (
        <div style={row}>
            <IconButton {...args} size="xl" />
            <IconButton {...args} size="lg" />
            <IconButton {...args} size="md" />
            <IconButton {...args} size="sm" />
            <IconButton {...args} size="xs" />
            <IconButton {...args} size="2xs" />
        </div>
    ),
};

const SCALE = {xl: 64, lg: 56, md: 48, sm: 40, xs: 32, "2xs": 24} as const;

/**
 * Squares in a row with no room: each keeps its size and the row overflows rather than squeezing them. A declared
 * width alone gave way, and Fleet's header drew its 48 theme button 34 × 48 (Tej, 2026-11-01). The test measures
 * every size.
 */
export const InATightRow: Story = {
    args: {circle: true, hierarchy: "secondary"},
    render: (args) => (
        <div style={{display: "flex", width: 120, gap: 4}} data-testid="tight-row">
            {(Object.keys(SCALE) as (keyof typeof SCALE)[]).map((size) => (
                <IconButton key={size} {...args} size={size} aria-label={`Add ${size}`} tooltip={false} />
            ))}
        </div>
    ),
    play: async ({canvas}) => {
        for (const [size, px] of Object.entries(SCALE)) {
            const box = canvas.getByRole("button", {name: `Add ${size}`}).getBoundingClientRect();
            await expect(box.width, `${size} width`).toBe(px);
            await expect(box.height, `${size} height`).toBe(px);
        }
    },
};

export const Circle: Story = {
    args: {circle: true},
    render: (args) => (
        <div style={row}>
            <IconButton {...args} hierarchy="primary" />
            <IconButton {...args} hierarchy="secondary" />
            <IconButton {...args} hierarchy="tertiary" />
            <IconButton {...args} hierarchy="primary" size="xs" />
        </div>
    ),
};

export const Destructive: Story = {
    args: {destructive: true, icon: TrashIcon, "aria-label": "Delete"},
    render: (args) => (
        <div style={row}>
            <IconButton {...args} hierarchy="primary" />
            <IconButton {...args} hierarchy="secondary" />
            <IconButton {...args} hierarchy="tertiary" />
        </div>
    ),
};

/** Monochrome icons for brand-colored surfaces — same panel rule as the Button's Generic story. */
export const Generic: Story = {
    args: {generic: true},
    render: (args) => (
        <div style={{...row, padding: 24, borderRadius: 12}} className="bg-surface-primary-elevation-4">
            <IconButton {...args} hierarchy="primary" />
            <IconButton {...args} hierarchy="secondary" />
            <IconButton {...args} hierarchy="tertiary" />
        </div>
    ),
};

export const Disabled: Story = {
    args: {disabled: true},
    render: (args) => (
        <div style={row}>
            <IconButton {...args} hierarchy="primary" />
            <IconButton {...args} hierarchy="secondary" />
            <IconButton {...args} hierarchy="tertiary" />
        </div>
    ),
};

/* ── Full matrix ───────────────────────────────────────────────────────── */
const SIZES = ["lg", "md", "sm", "xs"] as const;
const HIERARCHIES = ["primary", "secondary", "tertiary"] as const;
const STATES = [
    {label: "Default", props: {}},
    {label: "Hover", props: {"data-hover": ""}},
    {label: "Disabled", props: {disabled: true}},
    {label: "Loading", props: {loading: true}},
] as const;
const FAMILIES = [
    {label: "Default", props: {}, onBrandSurface: false},
    {label: "Destructive", props: {destructive: true}, onBrandSurface: false},
    {label: "Generic", props: {generic: true}, onBrandSurface: true},
] as const;

function MatrixTable({family, circle}: { family: (typeof FAMILIES)[number]; circle: boolean }) {
    const cell = {padding: "8px 12px", verticalAlign: "middle"} as const;
    const head = "body-sm-semibold text-text-secondary";
    const sub = "body-sm text-text-tertiary";
    return (
        <div className={family.onBrandSurface ? "bg-surface-primary-elevation-4 rounded-md" : "rounded-md border border-stroke-subtle"} style={{padding: 16, overflowX: "auto"}}>
            <table style={{borderCollapse: "collapse"}}>
                <thead>
                    <tr>
                        <th style={cell}><span className="sr-only">Hierarchy</span></th>
                        <th style={cell}><span className="sr-only">State</span></th>
                        {SIZES.map((s) => <th key={s} style={{...cell, textAlign: "left"}} className={head}>{s}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {HIERARCHIES.map((h) =>
                        STATES.map((st, i) => (
                            <tr key={`${h}-${st.label}`}>
                                {i === 0 && <th rowSpan={STATES.length} style={{...cell, textAlign: "left", verticalAlign: "top"}} className={head}>{h}</th>}
                                <td style={cell} className={sub}>{st.label}</td>
                                {SIZES.map((s) => (
                                    <td key={s} style={cell}>
                                        <IconButton hierarchy={h} size={s} circle={circle} icon={PlusIcon} aria-label="Add" {...family.props} {...st.props} />
                                    </td>
                                ))}
                            </tr>
                        )),
                    )}
                </tbody>
            </table>
        </div>
    );
}

/** The complete Figma IconButton matrix — 3 families × 2 shapes × 3 hierarchies × 4 states × 4 sizes. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {FAMILIES.map((family) =>
                [false, true].map((circle) => (
                    <section key={`${family.label}-${circle}`}>
                        <h2 className="header-md-semibold" style={{marginBottom: 12}}>{family.label} · {circle ? "Circle" : "Square"}</h2>
                        <MatrixTable family={family} circle={circle} />
                    </section>
                )),
            )}
        </div>
    ),
};
