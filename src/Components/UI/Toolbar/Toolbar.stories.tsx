import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, fn, userEvent, waitFor, within} from 'storybook/test';
import {
    ArrowArcLeftIcon,
    ArrowArcRightIcon,
    CaretDownIcon,
    ChatCircleIcon,
    CornersOutIcon,
    GridFourIcon,
    LinkSimpleIcon,
    MinusIcon,
    PlusIcon,
    TextAlignCenterIcon,
    TextAlignLeftIcon,
    TextAlignRightIcon,
    TextBIcon,
    TextItalicIcon,
    TextUnderlineIcon,
} from '@phosphor-icons/react';
import {Menu} from '../Selections/Menu';
import {MenuItem} from '../Selections/MenuItem';
import {
    Toolbar,
    ToolbarButton,
    ToolbarGroup,
    ToolbarIconButton,
    ToolbarSeparator,
    ToolbarToggle,
    ToolbarToggleGroup,
} from './Toolbar';

const meta: Meta<typeof Toolbar> = {
    title: "Components/Universal/Toolbar",
    component: Toolbar,
    args: {
        "aria-label": "Text Formatting",
        orientation: "horizontal",
        size: "sm",
        elevated: true,
        generic: false,
        disabled: false,
    },
    argTypes: {
        orientation: {control: "select", options: ["horizontal", "vertical"]},
        size: {control: "select", options: ["lg", "md", "sm", "xs"]},
        elevated: {control: "boolean"},
        generic: {control: "boolean"},
        disabled: {control: "boolean"},
        loopFocus: {control: "boolean"},
    },
    // An editor's toolbar, as Dock's rich-text editor uses one: toggles that stay
    // on, a one-of-three alignment set, an action, and a menu that reads as
    // active while it's open.
    render: (args) => (
        <Toolbar {...args}>
            <Menu trigger={<ToolbarButton trailingIcon={CaretDownIcon}>Text Style</ToolbarButton>}>
                <MenuItem>Body</MenuItem>
                <MenuItem>Heading 1</MenuItem>
                <MenuItem>Heading 2</MenuItem>
            </Menu>
            <ToolbarSeparator />
            <ToolbarToggleGroup aria-label="Style" defaultValue={["bold"]}>
                <ToolbarToggle value="bold" icon={TextBIcon} aria-label="Bold" />
                <ToolbarToggle value="italic" icon={TextItalicIcon} aria-label="Italic" />
                <ToolbarToggle value="underline" icon={TextUnderlineIcon} aria-label="Underline" />
            </ToolbarToggleGroup>
            <ToolbarSeparator />
            <ToolbarToggleGroup aria-label="Alignment" selection="single" defaultValue={["left"]}>
                <ToolbarToggle value="left" icon={TextAlignLeftIcon} aria-label="Align Left" />
                <ToolbarToggle value="center" icon={TextAlignCenterIcon} aria-label="Align Center" />
                <ToolbarToggle value="right" icon={TextAlignRightIcon} aria-label="Align Right" />
            </ToolbarToggleGroup>
            <ToolbarSeparator />
            <ToolbarIconButton icon={LinkSimpleIcon} aria-label="Add a Link" />
            <ToolbarButton leadingIcon={ChatCircleIcon}>Comment</ToolbarButton>
        </Toolbar>
    ),
};

export default meta;

type Story = StoryObj<typeof Toolbar>;

export const Playground: Story = {};

/** An action's own `onClick` runs (the first version dropped it). */
export const Actions: Story = {
    args: {"aria-label": "Map Zoom", orientation: "vertical"},
    render: (args) => (
        <Toolbar {...args}>
            <ToolbarIconButton icon={PlusIcon} aria-label="Zoom In" onClick={zoomIn} />
            <ToolbarIconButton icon={MinusIcon} aria-label="Zoom Out" onClick={zoomOut} />
            <ToolbarSeparator />
            <ToolbarIconButton icon={CornersOutIcon} aria-label="Show Everything" />
        </Toolbar>
    ),
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole("button", {name: "Zoom In"}));
        await userEvent.click(canvas.getByRole("button", {name: "Zoom Out"}));
        await userEvent.click(canvas.getByRole("button", {name: "Zoom Out"}));
        await expect(zoomIn).toHaveBeenCalledTimes(1);
        await expect(zoomOut).toHaveBeenCalledTimes(2);
    },
};
const zoomIn = fn();
const zoomOut = fn();

/** Zoom tools whose Zoom In and Fit go busy while they work. */
function BusyZoom() {
    const [zooming, setZooming] = useState(false);
    const [fitting, setFitting] = useState(false);
    return (
        <Toolbar aria-label="Map Zoom">
            <ToolbarIconButton icon={PlusIcon} aria-label="Zoom In" loading={zooming} onClick={() => setZooming(true)} />
            <ToolbarButton loading={fitting} onClick={() => setFitting(true)}>Fit</ToolbarButton>
            <ToolbarIconButton icon={MinusIcon} aria-label="Zoom Out" />
        </Toolbar>
    );
}

/**
 * A tool pressed from the keyboard that goes busy keeps the focus, so the arrow keys carry on along the toolbar.
 * (Loading set the native `disabled`, which dropped the focus to the page.)
 */
export const LoadingKeepsFocus: Story = {
    render: () => <BusyZoom />,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        await userEvent.tab();
        const zoomIn = canvas.getByRole("button", {name: "Zoom In"});
        await expect(document.activeElement).toBe(zoomIn);
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(zoomIn).toHaveAttribute("aria-busy", "true"));
        await expect(document.activeElement, "the focus stays on Zoom In").toBe(zoomIn);
        await userEvent.keyboard("{ArrowRight}");
        const fit = canvas.getByRole("button", {name: "Fit"});
        await expect(document.activeElement).toBe(fit);
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(fit).toHaveAttribute("aria-busy", "true"));
        await expect(document.activeElement, "the focus stays on Fit").toBe(fit);
        await userEvent.keyboard("{ArrowRight}");
        await expect(document.activeElement, "and moves on along the toolbar").toBe(canvas.getByRole("button", {name: "Zoom Out"}));
    },
};

/**
 * Checked by the type checker (`tsc -b`), never rendered: an icon-only toggle must be named, because its name is all
 * it says and its tooltip shows it. Without one it was an unnamed button with an empty tooltip.
 */
void [
    // @ts-expect-error -- an icon-only toggle needs `aria-label`
    <ToolbarToggle key="unnamed" icon={TextBIcon} />,
    <ToolbarToggle key="named" icon={TextBIcon} aria-label="Bold" />,
    <ToolbarToggle key="labelled" icon={TextBIcon}>Bold</ToolbarToggle>,
    <ToolbarToggle key="label only">Bold</ToolbarToggle>,
];

/** Toggles stay on until pressed again, and say so to screen readers; a single-selection group keeps exactly one on. */
export const Toggles: Story = {
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const italic = canvas.getByRole("button", {name: "Italic"});
        await expect(italic).toHaveAttribute("aria-pressed", "false");
        await userEvent.click(italic);
        await expect(italic).toHaveAttribute("aria-pressed", "true");
        await expect(canvas.getByRole("button", {name: "Bold"})).toHaveAttribute("aria-pressed", "true");
        await userEvent.click(canvas.getByRole("button", {name: "Align Center"}));
        await expect(canvas.getByRole("button", {name: "Align Center"})).toHaveAttribute("aria-pressed", "true");
        await expect(canvas.getByRole("button", {name: "Align Left"})).toHaveAttribute("aria-pressed", "false");
    },
};

/** A tool with a menu reads as active while the menu is open (`data-popup-open`), as Dock's editor tools do. */
export const MenuTool: Story = {
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const trigger = canvas.getByRole("button", {name: "Text Style"});
        await userEvent.click(trigger);
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
        await expect(trigger).toHaveAttribute("data-popup-open");
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        // And gone: the menu's focus guards stay until its exit has played, and the page's accessibility check
        // read them as focusable-but-hidden when it ran first (on a busy machine, 2026-12-11).
        await waitFor(() => expect(document.querySelector("[role=menu], [data-base-ui-focus-guard]")).toBeNull());
    },
};

/** `orientation="vertical"` stacks the items (↑ / ↓ move focus); tooltips sit beside it so they never cover the next button. */
export const Vertical: Story = {
    args: {"aria-label": "Canvas Tools", orientation: "vertical"},
    render: (args) => (
        <Toolbar {...args}>
            <ToolbarIconButton icon={PlusIcon} aria-label="Zoom In" />
            <ToolbarIconButton icon={MinusIcon} aria-label="Zoom Out" />
            <ToolbarIconButton icon={CornersOutIcon} aria-label="Show Everything" />
            <ToolbarSeparator />
            <ToolbarToggle icon={GridFourIcon} aria-label="Show the Grid" defaultPressed />
        </Toolbar>
    ),
};

/** `size` sizes every item (the Button sizes); `sm` and `xs` also tighten the tray, as PillTabBar's does at Xs. */
export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, justifyItems: "start"}}>
            {(["lg", "md", "sm", "xs"] as const).map((size) => (
                <Toolbar key={size} {...args} size={size} aria-label={`Text Formatting, ${size}`}>
                    <ToolbarToggle icon={TextBIcon} aria-label="Bold" defaultPressed />
                    <ToolbarToggle icon={TextItalicIcon} aria-label="Italic" />
                    <ToolbarToggle icon={TextUnderlineIcon} aria-label="Underline" />
                    <ToolbarSeparator />
                    <ToolbarButton leadingIcon={ChatCircleIcon}>Comment</ToolbarButton>
                </Toolbar>
            ))}
        </div>
    ),
};

/** `generic`: a neutral tray (the generic Menu's surface), neutral ink, and a neutral "on". Next to the themed default. */
export const Generic: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 24, alignItems: "flex-start"}}>
            {[false, true].map((generic) => (
                <Toolbar key={String(generic)} {...args} generic={generic} orientation="vertical" aria-label={generic ? "Canvas Tools, generic" : "Canvas Tools, themed"}>
                    <ToolbarIconButton icon={PlusIcon} aria-label="Zoom In" />
                    <ToolbarIconButton icon={MinusIcon} aria-label="Zoom Out" />
                    <ToolbarSeparator />
                    <ToolbarToggle icon={GridFourIcon} aria-label="Show the Grid" defaultPressed />
                </Toolbar>
            ))}
        </div>
    ),
};

/** A disabled item stays focusable, so arrowing along the toolbar still finds it; it's announced as disabled and does nothing. */
export const DisabledItem: Story = {
    args: {"aria-label": "History"},
    render: (args) => (
        <Toolbar {...args}>
            <ToolbarIconButton icon={ArrowArcLeftIcon} aria-label="Undo" />
            <ToolbarIconButton icon={ArrowArcRightIcon} aria-label="Redo" disabled />
        </Toolbar>
    ),
};

/** `ToolbarGroup` keeps related actions together inside one toolbar. */
export const Groups: Story = {
    render: (args) => (
        <Toolbar {...args}>
            <ToolbarGroup aria-label="History">
                <ToolbarIconButton icon={ArrowArcLeftIcon} aria-label="Undo" />
                <ToolbarIconButton icon={ArrowArcRightIcon} aria-label="Redo" />
            </ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarToggleGroup aria-label="Style">
                <ToolbarToggle value="bold" icon={TextBIcon} aria-label="Bold" />
                <ToolbarToggle value="italic" icon={TextItalicIcon} aria-label="Italic" />
            </ToolbarToggleGroup>
        </Toolbar>
    ),
};

/** Floating over content, as CombJelly Fleet's map controls do (generic): the list's button at one corner, zoom at the other. */
export const OverContent: Story = {
    render: () => (
        <div
            className="bg-surface-elevation-1"
            style={{position: "relative", width: 420, height: 280, borderRadius: 16, overflow: "hidden"}}
        >
            <div style={{position: "absolute", left: 16, bottom: 16}}>
                <Toolbar aria-label="Routers" generic>
                    <ToolbarButton>Routers (3)</ToolbarButton>
                </Toolbar>
            </div>
            <div style={{position: "absolute", right: 16, bottom: 16}}>
                <Toolbar aria-label="Map Zoom" orientation="vertical" generic>
                    <ToolbarIconButton icon={PlusIcon} aria-label="Zoom In" tooltipSide="left" />
                    <ToolbarIconButton icon={MinusIcon} aria-label="Zoom Out" tooltipSide="left" />
                    <ToolbarIconButton icon={CornersOutIcon} aria-label="Show Everything" tooltipSide="left" />
                </Toolbar>
            </div>
        </div>
    ),
};
