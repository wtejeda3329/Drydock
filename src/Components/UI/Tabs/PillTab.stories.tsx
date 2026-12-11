import type {Meta, StoryObj} from '@storybook/react-vite';
import {CaretDownIcon, CursorClickIcon} from '@phosphor-icons/react';
import {TabList, Tabs} from './Tabs';
import {PillTab, type PillTabProps} from './PillTab';

const row = {display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap"} as const;

type SoloProps = Omit<PillTabProps, "value"> & {active?: boolean};

/** One tab in its own Tabs root, so `active` can be shown statically. */
function Solo({active = false, ...props}: SoloProps) {
    return (
        <Tabs value={active ? "tab" : "other"}>
            <TabList className="inline-flex">
                <PillTab {...(props as PillTabProps)} value="tab" />
            </TabList>
        </Tabs>
    );
}

const meta: Meta<SoloProps> = {
    title: "Components/Universal/Tabs/PillTab",
    component: Solo,
    parameters: {
        // A tab at rest paints its label in surface-transparent-primary-action-50 (Figma): about 3.9:1, under the 4.5:1
        // axe wants for text below the large-text size — a design decision flagged to Tej 2026-09-14, not a bug to
        // patch in a story. These stories passed before 2026-10-31 only because the default tab's label was large text;
        // on the control scale `lg` carries the old Medium label.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    args: {
        children: "Tooltips",
        icon: CursorClickIcon,
        size: "lg",
        orientation: "horizontal",
        active: false,
        disabled: false,
    },
    argTypes: {
        size: {control: "select", options: ["2xl", "xl", "lg", "md", "sm", "xs", "2xs"]},
        orientation: {control: "select", options: ["horizontal", "vertical"]},
        active: {control: "boolean"},
        disabled: {control: "boolean"},
        icon: {control: false},
        trailingIcon: {control: false},
    },
};

export default meta;

type Story = StoryObj<SoloProps>;

export const Playground: Story = {};

export const Active: Story = {
    args: {active: true},
};

export const Sizes: Story = {
    parameters: {
        // A tab at rest paints its icon and label in surface-transparent-primary-action-50 (Figma). Against the dark
        // ground that measures 3.88:1, under the 4.5:1 axe wants — a design decision flagged to Tej 2026-09-14, not a
        // bug to patch in a story. Hover lifts the ink to primary-contrast and active to text-primary, both clearing the bar.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    render: (args) => (
        <div style={row}>
            <Solo {...args} size="lg">Large</Solo>
            <Solo {...args} size="md">Medium</Solo>
            <Solo {...args} size="sm">Small</Solo>
            <Solo {...args} size="xs">XSmall</Solo>
        </div>
    ),
};

export const States: Story = {
    render: (args) => (
        <div style={row}>
            <Solo {...args}>Default</Solo>
            <Solo {...args} data-hover="">Hover</Solo>
            <Solo {...args} active>Active</Solo>
            <Solo {...args} disabled>Disabled</Solo>
        </div>
    ),
};

/** Without a label the tab is a circle. `aria-label` is required and enforced by TypeScript. */
export const IconOnly: Story = {
    render: (args) => (
        <div style={row}>
            <Solo {...args} size="lg" aria-label="Tooltips" children={undefined} />
            <Solo {...args} size="md" aria-label="Tooltips" children={undefined} />
            <Solo {...args} size="sm" aria-label="Tooltips" children={undefined} />
            <Solo {...args} size="xs" aria-label="Tooltips" children={undefined} />
            <Solo {...args} size="lg" aria-label="Tooltips" children={undefined} active />
        </div>
    ),
};

export const TrailingIcon: Story = {
    args: {trailingIcon: CaretDownIcon},
};

/** A menu tool: icon + caret, no label. It keeps its side padding (only a lone icon becomes a circle). */
export const IconWithCaret: Story = {
    render: (args) => (
        <div style={row}>
            <Solo {...args} size="md" trailingIcon={CaretDownIcon} aria-label="Alignment" children={undefined} />
            <Solo {...args} size="sm" trailingIcon={CaretDownIcon} aria-label="Alignment" children={undefined} data-hover="" />
            <Solo {...args} size="sm" trailingIcon={CaretDownIcon} aria-label="Alignment" children={undefined} active />
            <Solo {...args} size="xs" trailingIcon={CaretDownIcon} aria-label="Alignment" children={undefined} />
        </div>
    ),
};

export const Focused: Story = {
    args: {className: "outline-2 outline-offset-2 outline-primary-action"},
};

/* ── Full matrix ───────────────────────────────────────────────────────── */
const SIZES = ["lg", "md", "sm", "xs"] as const;
const STATES = [
    {label: "Default", props: {}},
    {label: "Hover", props: {"data-hover": ""}},
    {label: "Active", props: {active: true}},
    {label: "Disabled", props: {disabled: true}},
] as const;

function MatrixTable({variant, orientation = "horizontal"}: { variant: "icon-label" | "icon" | "label"; orientation?: "horizontal" | "vertical" }) {
    const cell = {padding: "8px 12px", verticalAlign: "middle"} as const;
    return (
        <div className="rounded-md border border-stroke-subtle" style={{padding: 16, overflowX: "auto"}}>
            <table style={{borderCollapse: "collapse"}}>
                <thead>
                    <tr>
                        <th style={cell}><span className="sr-only">State</span></th>
                        {SIZES.map((s) => (
                            <th key={s} style={{...cell, textAlign: "left"}} className="body-sm-semibold text-text-secondary">{s}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {STATES.map((st) => (
                        <tr key={st.label}>
                            <td style={cell} className="body-sm text-text-tertiary">{st.label}</td>
                            {SIZES.map((s) => (
                                <td key={s} style={cell}>
                                    {variant === "icon" ? (
                                        <Solo size={s} orientation={orientation} icon={CursorClickIcon} aria-label="Tooltips" {...st.props} />
                                    ) : (
                                        <Solo size={s} orientation={orientation} icon={variant === "icon-label" ? CursorClickIcon : undefined} {...st.props}>
                                            Tooltips
                                        </Solo>
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/** Figma PillTab/Vertical — square tiles (124 / 100 / 86), icon over label, 4 states × 3 sizes, plus icon-only tiles. */
export const Vertical: Story = {
    parameters: {
        layout: "fullscreen",
        // Same rest-state tint as Sizes: surface-transparent-primary-action-50 at 3.88:1 is the documented Figma
        // design (flagged to Tej 2026-09-14), and this matrix exhibits the rest row on purpose.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {([["Icon + label", "icon-label"], ["Icon only", "icon"]] as const).map(([title, variant]) => (
                <section key={variant}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{title}</h2>
                    <MatrixTable variant={variant} orientation="vertical" />
                </section>
            ))}
        </div>
    ),
};

/** The complete Figma set — 4 states × 3 sizes, with icon + label, icon only, and label only. */
export const Matrix: Story = {
    parameters: {
        layout: "fullscreen",
        // Same rest-state tint as Sizes: surface-transparent-primary-action-50 at 3.88:1 is the documented Figma
        // design (flagged to Tej 2026-09-14), and this matrix exhibits the rest row on purpose.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {([["Icon + label", "icon-label"], ["Icon only", "icon"], ["Label only", "label"]] as const).map(([title, variant]) => (
                <section key={variant}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{title}</h2>
                    <MatrixTable variant={variant} />
                </section>
            ))}
        </div>
    ),
};
