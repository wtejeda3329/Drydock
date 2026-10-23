import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {FishIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {MenuItem, MenuItemGroup} from '../Selections/MenuItem';
import {Drawer, type DrawerSide} from './Drawer';

const SIDES: DrawerSide[] = ["bottom", "left", "right"];

const meta: Meta<typeof Drawer> = {
    title: "Components/Universal/Modal & Drawer/Drawer",
    component: Drawer,
    args: {
        side: "bottom",
        title: "Drawer Title",
        description: "Put whatever content you want in here",
        cancel: {label: "Action"},
        confirm: {label: "Action"},
        dismissible: true,
        handle: true,
        swipeToDismiss: true,
        icon: FishIcon,
    },
    argTypes: {
        swipeToDismiss: {control: "boolean"},
        tint: {control: "inline-radio", options: ["brand", "neutral"]},
        overlay: {control: "boolean"},
        pill: {control: "boolean"},
        side: {control: "select", options: SIDES},
        title: {control: "text"},
        description: {control: "text"},
        dismissible: {control: "boolean"},
        handle: {control: "boolean"},
        disablePointerDismissal: {control: "boolean"},
        icon: {control: false},
        cancel: {control: false},
        confirm: {control: false},
        footer: {control: false},
        trigger: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => <Drawer {...args} trigger={<Button hierarchy="secondary">Open the drawer</Button>} />,
};

export default meta;

type Story = StoryObj<typeof Drawer>;

/** The phone sheet: slides up from the bottom edge. */
export const Playground: Story = {};

export const Sides: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 12, flexWrap: "wrap"}}>
            {SIDES.map((side) => (
                <Drawer key={side} {...args} side={side} trigger={<Button hierarchy="secondary">{side}</Button>} />
            ))}
        </div>
    ),
};

function ControlledExample() {
    const [open, setOpen] = useState(false);
    const [sort, setSort] = useState("volume");
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Button hierarchy="secondary" onClick={() => setOpen(true)}>
                Sort markets
            </Button>
            <Drawer open={open} onOpenChange={setOpen} title="Sort by" confirm={{label: "Done"}} cancel={false}>
                <MenuItemGroup type="single" value={sort} onValueChange={setSort} aria-label="Sort by">
                    <MenuItem value="volume">Volume</MenuItem>
                    <MenuItem value="newest">Newest</MenuItem>
                    <MenuItem value="closing">Closing soon</MenuItem>
                </MenuItemGroup>
            </Drawer>
            <span className="body-lg text-text-secondary">sort: {sort}</span>
        </div>
    );
}

/** A sheet full of MenuItems — the mobile pattern for pickers. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** A side drawer with long content scrolls its body. */
export const Scrolling: Story = {
    render: (args) => (
        <Drawer {...args} side="right" title="Terms" cancel={false} confirm={{label: "Accept"}} trigger={<Button hierarchy="secondary">Open terms</Button>}>
            {Array.from({length: 30}, (_, i) => (
                <p key={i}>
                    Clause {i + 1}: Put whatever content you want in here. It scrolls inside the sheet while the header and footer stay put.
                </p>
            ))}
        </Drawer>
    ),
};

/**
 * **Swipe it away.** On a touch device, drag a bottom sheet down to dismiss:
 * past roughly a third of its height, or a fast flick from anywhere above
 * that. Anything shorter springs back.
 *
 * ⚠️ The `handle` used to draw the affordance and honour NOTHING — no
 * pointer, touch or drag handling anywhere in the component — which is worse
 * than having no handle at all (Tej, 2026-09-22).
 *
 * ⚠️ Drag from the handle ALWAYS; from the body only while the body is
 * scrolled to the top, or the sheet fights its own content and a long drawer
 * becomes impossible to read. Scroll this one down and try — the sheet stays
 * put and the text moves instead.
 */
export const SwipeToDismiss: Story = {
    render: (args) => (
        <Drawer
            {...args}
            side="bottom"
            handle
            title="Terms"
            cancel={false}
            confirm={{label: "Accept"}}
            trigger={<Button hierarchy="secondary">Open a tall sheet</Button>}
        >
            {Array.from({length: 24}, (_, i) => (
                <p key={i}>
                    Clause {i + 1}: put whatever content you want in here. It scrolls inside the
                    sheet while the header and footer stay put.
                </p>
            ))}
        </Drawer>
    ),
};
