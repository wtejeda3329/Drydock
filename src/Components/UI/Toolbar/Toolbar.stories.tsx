import type {Meta, StoryObj} from '@storybook/react-vite';
import {
    ArrowArcLeftIcon,
    ArrowArcRightIcon,
    ChatCircleIcon,
    CornersOutIcon,
    LinkSimpleIcon,
    MinusIcon,
    PlusIcon,
    TextBIcon,
    TextItalicIcon,
    TextUnderlineIcon,
} from '@phosphor-icons/react';
import {Toolbar, ToolbarButton, ToolbarGroup, ToolbarIconButton, ToolbarSeparator} from './Toolbar';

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
    render: (args) => (
        <Toolbar {...args}>
            <ToolbarIconButton icon={TextBIcon} aria-label="Bold" />
            <ToolbarIconButton icon={TextItalicIcon} aria-label="Italic" />
            <ToolbarIconButton icon={TextUnderlineIcon} aria-label="Underline" />
            <ToolbarSeparator />
            <ToolbarIconButton icon={LinkSimpleIcon} aria-label="Add a Link" />
            <ToolbarSeparator />
            <ToolbarButton leadingIcon={ChatCircleIcon}>Comment</ToolbarButton>
        </Toolbar>
    ),
};

export default meta;

type Story = StoryObj<typeof Toolbar>;

export const Playground: Story = {};

/** `orientation="vertical"` stacks the items (↑ / ↓ move focus); tooltips sit beside it so they never cover the next button. A map's zoom controls. */
export const Vertical: Story = {
    args: {"aria-label": "Map Zoom", orientation: "vertical"},
    render: (args) => (
        <Toolbar {...args}>
            <ToolbarIconButton icon={PlusIcon} aria-label="Zoom In" />
            <ToolbarIconButton icon={MinusIcon} aria-label="Zoom Out" />
            <ToolbarSeparator />
            <ToolbarIconButton icon={CornersOutIcon} aria-label="Show Everything" />
        </Toolbar>
    ),
};

/** `size` sizes every button (the Button sizes); `sm` and `xs` also tighten the tray, as ToolTabBar's does at Xs. */
export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24, justifyItems: "start"}}>
            {(["lg", "md", "sm", "xs"] as const).map((size) => (
                <Toolbar key={size} {...args} size={size} aria-label={`Text Formatting, ${size}`}>
                    <ToolbarIconButton icon={TextBIcon} aria-label="Bold" />
                    <ToolbarIconButton icon={TextItalicIcon} aria-label="Italic" />
                    <ToolbarIconButton icon={TextUnderlineIcon} aria-label="Underline" />
                    <ToolbarSeparator />
                    <ToolbarButton leadingIcon={ChatCircleIcon}>Comment</ToolbarButton>
                </Toolbar>
            ))}
        </div>
    ),
};

/** `generic`: a neutral tray (the generic Menu's surface) and neutral ink, for a product whose chrome is neutral. Next to the themed default. */
export const Generic: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 24, alignItems: "flex-start"}}>
            {[false, true].map((generic) => (
                <Toolbar key={String(generic)} {...args} generic={generic} orientation="vertical" aria-label={generic ? "Map Zoom, generic" : "Map Zoom, themed"}>
                    <ToolbarIconButton icon={PlusIcon} aria-label="Zoom In" />
                    <ToolbarIconButton icon={MinusIcon} aria-label="Zoom Out" />
                    <ToolbarSeparator />
                    <ToolbarIconButton icon={CornersOutIcon} aria-label="Show Everything" />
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

/** `ToolbarGroup` keeps related items together inside one toolbar. */
export const Groups: Story = {
    render: (args) => (
        <Toolbar {...args}>
            <ToolbarGroup aria-label="History">
                <ToolbarIconButton icon={ArrowArcLeftIcon} aria-label="Undo" />
                <ToolbarIconButton icon={ArrowArcRightIcon} aria-label="Redo" />
            </ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarGroup aria-label="Style">
                <ToolbarIconButton icon={TextBIcon} aria-label="Bold" />
                <ToolbarIconButton icon={TextItalicIcon} aria-label="Italic" />
            </ToolbarGroup>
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
