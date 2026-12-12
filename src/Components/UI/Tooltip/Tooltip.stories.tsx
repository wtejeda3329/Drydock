import type {Meta, StoryObj} from '@storybook/react-vite';
import {CompassRoseIcon, CursorClickIcon, PlusIcon, TabsIcon, TrashIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {IconButton} from '../IconButton/IconButton';
import {PillTab} from '../Tabs/PillTab';
import {PillTabBar} from '../Tabs/PillTabBar';
import {useState} from 'react';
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

/* A button that does something, an info glyph and a plain word, each with a tooltip — and what the page around them
   heard of each tap. */
function TouchTargets() {
    const [presses, setPresses] = useState(0);
    const [heard, setHeard] = useState('');
    return (
        <div
            style={{...row, flexDirection: "column", alignItems: "flex-start"}}
            // What a tap on a control must still do: reach whatever the control sits in, unprevented.
            onClick={(event) => setHeard(event.defaultPrevented ? 'prevented' : 'heard')}
        >
            <div style={{display: "flex", alignItems: "center", gap: 24}}>
                <IconButton icon={TrashIcon} aria-label="Empty the Trash" hierarchy="secondary" circle onClick={() => setPresses((n) => n + 1)} />
                <Tooltip openOnClick content="The most the VPN connection can carry">
                    <IconButton icon={CompassRoseIcon} aria-label="About Maximum Speed" hierarchy="tertiary" circle tooltip={false} />
                </Tooltip>
                <Tooltip content="Last synced 2 minutes ago">
                    <span className="body-sm text-text-secondary">Synced</span>
                </Tooltip>
            </div>
            <p className="body-sm text-text-primary" data-testid="presses">Emptied {presses} times</p>
            <p className="body-sm text-text-primary" data-testid="heard">{heard}</p>
        </div>
    );
}

/**
 * On a touch screen nothing hovers, so a tap opens a tooltip — but only where the tap does nothing else. A button's
 * tap is its action and shows no label (every tooltip used to open on a tap, and a button's stayed over the page
 * until the next tap somewhere else; Tej, 2026-12-06). An info glyph (`openOnClick`) and a target that isn't a
 * control still open on a tap. The story pretends to be a touch screen: `(pointer: coarse)` matches.
 */
export const OnATouchScreen: Story = {
    beforeEach: () => {
        const real = window.matchMedia;
        window.matchMedia = (query: string) => {
            const list = real.call(window, query);
            return query === '(pointer: coarse)' ? ({matches: true, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false} as MediaQueryList) : list;
        };
        return () => {
            window.matchMedia = real;
        };
    },
    render: () => <TouchTargets />,
    play: async ({canvas, canvasElement}) => {
        const body = canvasElement.ownerDocument.body;
        const tooltip = () => body.querySelector('[data-slot="tooltip"]')?.textContent ?? null;
        const tap = (target: Element) => userEvent.pointer([{keys: '[TouchA>]', target}, {keys: '[/TouchA]', target}]);
        const settle = () => new Promise((resolve) => setTimeout(resolve, 500));

        // A button that does something: the tap runs it, the page around it hears the tap, and no label opens.
        await tap(canvas.getByRole('button', {name: 'Empty the Trash'}));
        await waitFor(() => expect(canvas.getByTestId('presses').textContent, 'the tap ran the button').toBe('Emptied 1 times'));
        await expect(canvas.getByTestId('heard').textContent, 'the tap reached the page, unprevented').toBe('heard');
        await settle();
        await expect(tooltip(), 'no label opens over a button that was tapped').toBe(null);

        // An info glyph: the tap is all it's for, so it opens — and stays until it is tapped again.
        const glyph = canvas.getByRole('button', {name: 'About Maximum Speed'});
        await tap(glyph);
        await waitFor(() => expect(tooltip(), 'an info glyph opens on a tap').toBe('The most the VPN connection can carry'));
        await settle();
        await expect(tooltip(), '…and stays').toBe('The most the VPN connection can carry');
        await tap(glyph);
        await waitFor(() => expect(tooltip(), 'a second tap closes it').toBe(null));

        // Something that isn't a control at all: a tap does nothing else there, so it opens too.
        await tap(canvas.getByText('Synced'));
        await waitFor(() => expect(tooltip(), 'a plain target opens on a tap').toBe('Last synced 2 minutes ago'));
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

/** Collapsed and icon-only PillTabs show the label they would have had. The active tab, whose label is visible, doesn't. */
export const OnPillTabBar: Story = {
    render: () => (
        <div style={row}>
            <PillTabBar defaultValue="buttons" size="md">
                <PillTab value="buttons" icon={CursorClickIcon}>Buttons</PillTab>
                <PillTab value="navigation" icon={CompassRoseIcon}>Navigation</PillTab>
                <PillTab value="tabs" icon={TabsIcon}>Tabs</PillTab>
                <PillTab value="icon-only" icon={PlusIcon} aria-label="Icon Only" />
            </PillTabBar>
        </div>
    ),
};

/**
 * A `TooltipProvider`'s `delay` is the group's: every tooltip in it waits that long, unless one sets its own. Each
 * Tooltip used to hand Base UI its 300 ms default, which beats a provider's, so a provider's delay did nothing. A
 * tooltip with no provider above still waits 300 ms. Not in the sidebar.
 */
export const ProviderDelay: Story = {
    tags: ["!dev", "!autodocs"],
    render: () => (
        <div style={row}>
            <TooltipProvider delay={1200}>
                <Tooltip content="Waits for the group">
                    <Button hierarchy="secondary">In a slow group</Button>
                </Tooltip>
            </TooltipProvider>
            <Tooltip content="Waits 300 ms">
                <Button hierarchy="secondary">On its own</Button>
            </Tooltip>
        </div>
    ),
    play: async ({canvas, canvasElement}) => {
        const shown = (text: string) => canvasElement.ownerDocument.body.querySelector('[data-slot="tooltip"]')?.textContent === text;
        const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

        await userEvent.hover(canvas.getByRole("button", {name: "In a slow group"}));
        await wait(600);
        await expect(shown("Waits for the group"), "not yet: the group waits 1200 ms").toBe(false);
        await waitFor(() => expect(shown("Waits for the group"), "then it opens").toBe(true), {timeout: 2000});
        await userEvent.unhover(canvas.getByRole("button", {name: "In a slow group"}));
        await waitFor(() => expect(canvasElement.ownerDocument.body.querySelector('[data-slot="tooltip"]')).toBeNull());

        await userEvent.hover(canvas.getByRole("button", {name: "On its own"}));
        await wait(100);
        await expect(shown("Waits 300 ms"), "not at once").toBe(false);
        await waitFor(() => expect(shown("Waits 300 ms"), "open by 300 ms and a little").toBe(true), {timeout: 500});
        await userEvent.unhover(canvas.getByRole("button", {name: "On its own"}));
    },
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
