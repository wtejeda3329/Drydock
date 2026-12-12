import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {ArrowRightIcon, PlusIcon, TrashIcon} from '@phosphor-icons/react';
import {expect, fn, userEvent, waitFor} from 'storybook/test';
import {Button, type ButtonHierarchy} from './Button';

const row = {display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap"} as const;

const meta: Meta<typeof Button> = {
    title: "Components/Universal/Button/Button",
    component: Button,
    args: {
        children: "Button",
    },
    argTypes: {
        hierarchy: {
            control: "select",
            options: ["primary", "secondary", "tertiary"],
        },
        size: {
            control: "select",
            options: ["xl", "lg", "md", "sm", "xs", "2xs"],
        },
        pill: {control: "boolean"},
        fullWidth: {control: "boolean"},
        destructive: {control: "boolean"},
        generic: {control: "boolean"},
        iconOnly: {control: "boolean"},
        loading: {control: "boolean"},
        disabled: {control: "boolean"},
    },
};

export default meta;

type Story = StoryObj<typeof Button>;

export const Playground: Story = {};

export const Primary: Story = {
    args: {hierarchy: "primary"},
};

export const Secondary: Story = {
    args: {hierarchy: "secondary"},
};

export const Tertiary: Story = {
    args: {hierarchy: "tertiary"},
};

export const Hierarchies: Story = {
    render: (args) => (
        <div style={row}>
            <Button {...args} hierarchy="primary">Primary</Button>
            <Button {...args} hierarchy="secondary">Secondary</Button>
            <Button {...args} hierarchy="tertiary">Tertiary</Button>
        </div>
    ),
};

export const Sizes: Story = {
    render: (args) => (
        <div style={row}>
            <Button {...args} size="xl">XL</Button>
            <Button {...args} size="lg">Large</Button>
            <Button {...args} size="md">Medium</Button>
            <Button {...args} size="sm">Small</Button>
            <Button {...args} size="xs">Xs</Button>
            <Button {...args} size="2xs">2xs</Button>
        </div>
    ),
};

const SCALE = {xl: 64, lg: 56, md: 48, sm: 40, xs: 32, "2xs": 24} as const;

/**
 * Buttons in a column too short for them: each keeps its height and the column overflows (or scrolls, when it
 * scrolls). A declared height alone gave way: combjelly.io's hero, a fixed-height column, crushed its 40 "Learn More"
 * to 24 (2026-11-01). The test measures every size.
 */
/**
 * A `className` beats the component's own spacing and corners, as it does in Tailwind everywhere else. Before
 * Drydock's `cn` knew its theme names, `px-0` and `rounded-sharp` sat beside the button's `px-xl` and
 * `rounded-button-xs`, and the stylesheet's order picked the winner (Dock's account chip stayed 50 wide, 2026-11-01).
 */
export const ClassNameOverrides: Story = {
    render: (args) => (
        <div style={row}>
            <Button {...args} className="px-0 rounded-sharp">No Padding</Button>
            <Button {...args} className="gap-density-xl">Density Gap</Button>
        </div>
    ),
    args: {leadingIcon: PlusIcon},
    play: async ({canvas}) => {
        const flat = getComputedStyle(canvas.getByRole("button", {name: "No Padding"}));
        await expect(flat.paddingLeft, "px-0 beats px-xl").toBe("0px");
        await expect(flat.borderTopLeftRadius, "rounded-sharp beats rounded-button-xs").toBe("0px");
        // The md size's own gap is `gap-xs`; the override's density xl is three times it in every brand.
        const gap = getComputedStyle(canvas.getByRole("button", {name: "Density Gap"})).columnGap;
        await expect(gap, "gap-density-xl beats the size's gap-xs").not.toBe(flat.columnGap);
    },
};

/** A link styled as a button stays a link: `render={<a href=… />}` keeps the anchor's role, and Base UI doesn't warn. */
export const AsLink: Story = {
    render: (args) => (
        <Button {...args} render={<a href="#docs" />}>
            Read the Docs
        </Button>
    ),
    play: async ({canvas}) => {
        const link = canvas.getByRole("link", {name: "Read the Docs"});
        await expect(link.tagName).toBe("A");
        await expect(link.getAttribute("role")).toBeNull();
        // Base UI's Button stamps its own attributes on whatever it renders; a link carries none of them.
        await expect([...link.attributes].map((attr) => attr.name).filter((name) => name === "type" || name.startsWith("data-") || name === "tabindex"), "button attributes on the link").toEqual([]);
    },
};

export const InAShortColumn: Story = {
    args: {hierarchy: "secondary"},
    render: (args) => (
        <div style={{display: "flex", flexDirection: "column", height: 120, gap: 4, alignItems: "flex-start"}}>
            {(Object.keys(SCALE) as (keyof typeof SCALE)[]).map((size) => (
                <Button key={size} {...args} size={size}>{`Learn More ${size}`}</Button>
            ))}
        </div>
    ),
    play: async ({canvas}) => {
        for (const [size, px] of Object.entries(SCALE)) {
            const box = canvas.getByRole("button", {name: `Learn More ${size}`}).getBoundingClientRect();
            await expect(box.height, `${size} height`).toBe(px);
        }
    },
};

export const Destructive: Story = {
    args: {destructive: true},
    render: (args) => (
        <div style={row}>
            <Button {...args} hierarchy="primary">Delete</Button>
            <Button {...args} hierarchy="secondary">Remove</Button>
            <Button {...args} hierarchy="tertiary">Clear all</Button>
        </div>
    ),
};

/**
 * Generic buttons are monochrome: they take the inverted surface ink, so they belong on a brand-colored
 * surface that flips with the theme — here `surface-primary-elevation-4`, dark in the dark theme and light
 * in the light theme. The panel is deliberately not `primary-action`: a brand's primary is pale in the dark
 * theme, where the monochrome ink is white, so the secondary and tertiary labels would not read on it.
 */
export const Generic: Story = {
    args: {generic: true},
    render: (args) => (
        <div style={{...row, padding: 24, borderRadius: 12}} className="bg-surface-primary-elevation-4">
            <Button {...args} hierarchy="primary">Primary</Button>
            <Button {...args} hierarchy="secondary">Secondary</Button>
            <Button {...args} hierarchy="tertiary">Tertiary</Button>
        </div>
    ),
};

export const Pill: Story = {
    args: {pill: true},
    render: (args) => (
        <div style={row}>
            <Button {...args} hierarchy="primary">Primary</Button>
            <Button {...args} hierarchy="secondary">Secondary</Button>
            <Button {...args} hierarchy="tertiary">Tertiary</Button>
            <Button {...args} hierarchy="primary" size="xs">Xs pill</Button>
        </div>
    ),
};

export const FullWidth: Story = {
    args: {fullWidth: true},
};

export const LeadingIcon: Story = {
    args: {leadingIcon: PlusIcon, children: "Create"},
};

export const TrailingIcon: Story = {
    args: {trailingIcon: ArrowRightIcon, children: "Continue"},
};

export const BothIcons: Story = {
    args: {leadingIcon: TrashIcon, trailingIcon: ArrowRightIcon, children: "Delete", destructive: true},
};

/** Prefer the `IconButton` component; this shows the underlying `iconOnly` mode. */
export const IconOnly: Story = {
    args: {leadingIcon: PlusIcon, iconOnly: true, "aria-label": "Add item"},
    render: (args) => (
        <div style={row}>
            <Button {...args} size="lg" />
            <Button {...args} size="md" />
            <Button {...args} size="sm" />
            <Button {...args} size="xs" />
        </div>
    ),
};

export const Loading: Story = {
    args: {loading: true},
    render: (args) => (
        <div style={row}>
            <Button {...args} hierarchy="primary">Saving</Button>
            <Button {...args} hierarchy="secondary">Saving</Button>
            <Button {...args} hierarchy="tertiary">Saving</Button>
        </div>
    ),
};

/**
 * A link styled as a button, disabled or loading: it looks disabled, it goes nowhere and its `onClick` doesn't run, as
 * a disabled button doesn't (it used to stay a live link at full strength, and Enter ran its `onClick` and followed
 * it). `focusableWhenDisabled` keeps one in the tab order, and a loading one stays there too and says it's busy.
 */
export const DisabledLink: Story = {
    args: {onClick: fn()},
    render: (args) => (
        <div style={row}>
            <Button {...args} render={<a href="#read-the-docs" />} disabled>Read the Docs</Button>
            <Button {...args} render={<a href="#download" />} loading>Download</Button>
            <Button {...args} render={<a href="#pricing" />} disabled focusableWhenDisabled>Pricing</Button>
        </div>
    ),
    play: async ({canvas, args}) => {
        const hash = window.location.hash;
        for (const name of ["Read the Docs", "Download", "Pricing"]) {
            const link = canvas.getByRole("link", {name});
            await expect(link, `${name}: announced as disabled`).toHaveAttribute("aria-disabled", "true");
            await expect(link.hasAttribute("data-disabled"), `${name}: styled as disabled`).toBe(true);
            await expect(getComputedStyle(link).opacity, `${name}: looks disabled`).toBe("0.4");
            await expect(link.hasAttribute("href"), `${name}: goes nowhere`).toBe(false);
            await expect([...link.attributes].map((attr) => attr.name), `${name}: no stray attribute`).not.toContain("focusablewhendisabled");
            link.click();
        }
        // The two that stay in the tab order: Enter does nothing either.
        for (const name of ["Download", "Pricing"]) {
            const link = canvas.getByRole("link", {name});
            link.focus();
            await expect(document.activeElement, `${name}: focusable`).toBe(link);
            await userEvent.keyboard("{Enter}");
        }
        await expect(canvas.getByRole("link", {name: "Read the Docs"}).tabIndex, "a disabled link is out of the tab order").toBe(-1);
        await expect(args.onClick).not.toHaveBeenCalled();
        await expect(window.location.hash).toBe(hash);
        const loading = canvas.getByRole("link", {name: "Download"});
        await expect(loading).toHaveAttribute("aria-busy", "true");
        await expect(loading.querySelector(".animate-spin"), "the spinner shows").not.toBeNull();
    },
};

/** A Save button that starts saving when it's pressed. */
function SaveButton({hierarchy}: {hierarchy: ButtonHierarchy}) {
    const [saving, setSaving] = useState(false);
    return <Button hierarchy={hierarchy} loading={saving} onClick={() => setSaving(true)}>{`Save ${hierarchy}`}</Button>;
}

/** What a button's own box looks like, property by property. */
const LOOK = ["opacity", "pointer-events", "cursor", "background-color", "background-image", "color", "border-top-color", "border-top-width", "border-top-left-radius", "box-shadow", "outline-style", "scale", "height"];
const lookOf = (el: Element) => Object.fromEntries(LOOK.map((p) => [p, getComputedStyle(el).getPropertyValue(p)]));

/**
 * Pressed from the keyboard, a button that starts loading keeps the focus and says it's busy, so the next Tab goes on
 * from where it was. Loading used to set the native `disabled`, which drops the focus to the page. It looks exactly
 * as it did: the test compares each loading button with a disabled one, property by property.
 */
export const LoadingKeepsFocus: Story = {
    render: () => (
        <div style={{display: "grid", gap: 12}}>
            {(["primary", "secondary", "tertiary"] as const).map((hierarchy) => (
                <div key={hierarchy} style={row} data-hierarchy={hierarchy}>
                    <SaveButton hierarchy={hierarchy} />
                    <Button hierarchy={hierarchy} disabled>{`Disabled ${hierarchy}`}</Button>
                </div>
            ))}
        </div>
    ),
    play: async ({canvas}) => {
        for (const hierarchy of ["primary", "secondary", "tertiary"] as const) {
            await userEvent.tab();
            const save = canvas.getByRole("button", {name: `Save ${hierarchy}`});
            await expect(document.activeElement).toBe(save);
            await userEvent.keyboard("{Enter}");
            await waitFor(() => expect(save).toHaveAttribute("aria-busy", "true"));
            await expect(document.activeElement, `${hierarchy}: the focus stays`).toBe(save);
            await expect(save, `${hierarchy}: announced as disabled`).toHaveAttribute("aria-disabled", "true");
            // Pressed again while it's busy, nothing happens.
            await userEvent.keyboard("{Enter}");
            // The same look as a disabled button, once it has faded to it (the focus ring aside: compare it at rest).
            save.blur();
            await Promise.all(save.getAnimations().map((animation) => animation.finished));
            await expect(lookOf(save), `${hierarchy}: looks as it did`).toEqual(lookOf(canvas.getByRole("button", {name: `Disabled ${hierarchy}`})));
            save.focus();
        }
    },
};

export const Disabled: Story = {
    args: {disabled: true},
    render: (args) => (
        <div style={row}>
            <Button {...args} hierarchy="primary">Primary</Button>
            <Button {...args} hierarchy="secondary">Secondary</Button>
            <Button {...args} hierarchy="tertiary">Tertiary</Button>
        </div>
    ),
};

export const Focused: Story = {
    args: {
        className: "outline-2 outline-offset-2 outline-primary-action",
    },
};

/* ── Full matrix ─────────────────────────────────────────────────────────
 * Every Figma variant: family (default / destructive / generic) × shape
 * (square / pill) × hierarchy × state × size. Hover is rendered statically via
 * the `data-hover` attribute (see the `hover` custom variant in drydock.css).
 */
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

function MatrixTable({family, pill}: { family: (typeof FAMILIES)[number]; pill: boolean }) {
    const cell = {padding: "8px 12px", verticalAlign: "middle"} as const;
    const head = "body-sm-semibold text-text-secondary";
    // Generic sits on a brand surface whose ink contract matches its own (see the Generic story):
    // `surface-primary-elevation-4` is dark in the dark theme and light in the light theme, so both the
    // monochrome buttons and the ordinary text tokens read on it.
    return (
        <div
            className={family.onBrandSurface ? "bg-surface-primary-elevation-4 rounded-md" : "rounded-md border border-stroke-subtle"}
            style={{padding: 16, overflowX: "auto"}}
        >
            <table style={{borderCollapse: "collapse"}}>
                <thead>
                    <tr>
                        <th style={cell}><span className="sr-only">Hierarchy</span></th>
                        <th style={cell}><span className="sr-only">State</span></th>
                        {SIZES.map((s) => (
                            <th key={s} style={{...cell, textAlign: "left"}} className={head}>
                                {s}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {HIERARCHIES.map((h) =>
                        STATES.map((st, i) => (
                            <tr key={`${h}-${st.label}`}>
                                {i === 0 && (
                                    <th rowSpan={STATES.length} style={{...cell, textAlign: "left", verticalAlign: "top"}} className={head}>
                                        {h}
                                    </th>
                                )}
                                <td style={cell} className="body-sm text-text-tertiary">
                                    {st.label}
                                </td>
                                {SIZES.map((s) => (
                                    <td key={s} style={cell}>
                                        <Button hierarchy={h} size={s} pill={pill} leadingIcon={PlusIcon} {...family.props} {...st.props}>
                                            Button
                                        </Button>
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

/** The complete Figma matrix — 3 families × 2 shapes × 3 hierarchies × 4 states × 4 sizes. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {FAMILIES.map((family) =>
                [false, true].map((pill) => (
                    <section key={`${family.label}-${pill}`}>
                        <h2 className="header-md-semibold" style={{marginBottom: 12}}>
                            {family.label} · {pill ? "Pill" : "Square"}
                        </h2>
                        <MatrixTable family={family} pill={pill} />
                    </section>
                )),
            )}
        </div>
    ),
};
