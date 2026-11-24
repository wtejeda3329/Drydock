import type {Meta, StoryObj} from '@storybook/react-vite';
import {CompassRoseIcon, CursorClickIcon, PlusIcon, TabsIcon, TrashIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {IconButton} from '../IconButton/IconButton';
import {ToolTab} from '../Tabs/ToolTab';
import {ToolTabBar} from '../Tabs/ToolTabBar';
import {expect, userEvent, waitFor} from 'storybook/test';
import {Tooltip, TooltipProvider} from './Tooltip';

const SUPPORTING = "Tooltips are used to describe or identify an element. In most scenarios, tooltips help the user understand the meaning, function or alt-text of an element.";

const row = {display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap", padding: 48} as const;

const meta: Meta<typeof Tooltip> = {
    title: "Components/Universal/Tooltip",
    component: Tooltip,
    args: {
        content: "This is a tooltip",
        side: "top",
        align: "center",
        arrow: true,
    },
    argTypes: {
        side: {control: "select", options: ["top", "bottom", "left", "right"]},
        align: {control: "select", options: ["start", "center", "end"]},
        arrow: {control: "boolean"},
        supporting: {control: "text"},
        children: {control: false},
        open: {control: "boolean"},
    },
    render: (args) => (
        <div style={{padding: 96, display: "flex", justifyContent: "center"}}>
            <Tooltip {...args}>
                <Button hierarchy="secondary">Hover me</Button>
            </Tooltip>
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof Tooltip>;

export const Playground: Story = {};

/** `supporting` adds a second paragraph in secondary ink and lets the tooltip wrap. */
export const SupportingText: Story = {
    args: {supporting: SUPPORTING, open: true},
};

export const Sides: Story = {
    render: (args) => (
        <div style={{...row, justifyContent: "center", gap: 96, padding: 120}}>
            {(["top", "bottom", "left", "right"] as const).map((side) => (
                <Tooltip key={side} {...args} side={side} open>
                    <Button hierarchy="secondary" size="sm">{side}</Button>
                </Tooltip>
            ))}
        </div>
    ),
};

/** `align` moves the arrow to the start or end of the tooltip — Figma's "Bottom left" and "Bottom right". */
export const Alignment: Story = {
    render: (args) => (
        <div style={{...row, justifyContent: "center", gap: 160, padding: 120}}>
            {(["start", "center", "end"] as const).map((align) => (
                <Tooltip key={align} {...args} align={align} open>
                    <IconButton icon={PlusIcon} hierarchy="secondary" size="sm" aria-label={align} tooltip={false} />
                </Tooltip>
            ))}
        </div>
    ),
};

export const NoArrow: Story = {
    args: {arrow: false, open: true},
};

/**
 * `openOnClick`, for info glyphs: a press opens it, and the pointer leaving doesn't close what a press opened. On a touch
 * screen the finger lifting reads as the pointer leaving, which used to shut a tapped tooltip at once (2026-11-23).
 */
export const OpenOnClick: Story = {
    render: () => (
        <div style={row}>
            <Tooltip openOnClick content="The most the VPN connection can carry">
                <IconButton icon={CompassRoseIcon} aria-label="About Maximum Speed" hierarchy="tertiary" circle tooltip={false} />
            </Tooltip>
        </div>
    ),
    play: async ({canvas, canvasElement}) => {
        const glyph = canvas.getByRole('button', {name: 'About Maximum Speed'});
        const shown = () => canvasElement.ownerDocument.body.textContent?.includes('The most the VPN connection can carry') ?? false;
        await userEvent.click(glyph);
        await waitFor(() => expect(shown(), 'a press opens it').toBe(true));
        await userEvent.unhover(glyph);
        await new Promise((resolve) => setTimeout(resolve, 400));
        await expect(shown(), 'the pointer leaving keeps it open').toBe(true);
        await userEvent.click(glyph);
        await waitFor(() => expect(shown(), 'a second press closes it').toBe(false));
    },
};

/** IconButton shows its `aria-label` as a tooltip out of the box. */
export const OnIconButton: Story = {
    render: () => (
        <TooltipProvider>
            <div style={row}>
                <IconButton icon={PlusIcon} aria-label="Add Item" />
                <IconButton icon={TrashIcon} aria-label="Delete" destructive hierarchy="secondary" />
                <IconButton icon={CursorClickIcon} aria-label="Select" hierarchy="tertiary" circle tooltipSide="top" />
                <IconButton icon={PlusIcon} aria-label="Custom Copy" tooltip="Adds a row below the current one" />
                <IconButton icon={PlusIcon} aria-label="No Tooltip" tooltip={false} hierarchy="secondary" />
            </div>
        </TooltipProvider>
    ),
};

/** Collapsed and icon-only ToolTabs show the label they would have had. The active tab, whose label is visible, doesn't. */
export const OnToolTabBar: Story = {
    render: () => (
        <div style={row}>
            <ToolTabBar defaultValue="buttons" size="md">
                <ToolTab value="buttons" icon={CursorClickIcon}>Buttons</ToolTab>
                <ToolTab value="navigation" icon={CompassRoseIcon}>Navigation</ToolTab>
                <ToolTab value="tabs" icon={TabsIcon}>Tabs</ToolTab>
                <ToolTab value="icon-only" icon={PlusIcon} aria-label="Icon Only" />
            </ToolTabBar>
        </div>
    ),
};

/* ── Full matrix ───────────────────────────────────────────────────────── */
const ARROWS = [
    {label: "None", props: {arrow: false}},
    {label: "Bottom center", props: {side: "top", align: "center"}},
    {label: "Bottom left", props: {side: "top", align: "start"}},
    {label: "Bottom right", props: {side: "top", align: "end"}},
    {label: "Top center", props: {side: "bottom", align: "center"}},
    {label: "Left", props: {side: "right"}},
    {label: "Right", props: {side: "left"}},
] as const;

/** Every Figma variant, held open: Supporting text × Arrow. Targets are the small squares. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {[false, true].map((supporting) => (
                <section key={String(supporting)}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>Supporting text = {String(supporting)}</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{display: "grid", gridTemplateColumns: `repeat(${supporting ? 2 : 4}, 1fr)`, gap: 24, padding: 24}}>
                        {ARROWS.map((a) => (
                            <div key={a.label} style={{display: "grid", gap: 8, justifyItems: "center", paddingTop: supporting ? 130 : 60, paddingBottom: supporting ? 130 : 60, paddingInline: supporting ? 360 : 40}}>
                                <Tooltip content="This is a tooltip" supporting={supporting ? SUPPORTING : undefined} open {...a.props}>
                                    <span className="rounded-xs bg-surface-transparent-primary-action-25" style={{display: "inline-block", width: 24, height: 24}} />
                                </Tooltip>
                                <span className="body-sm text-text-tertiary">{a.label}</span>
                            </div>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    ),
};
