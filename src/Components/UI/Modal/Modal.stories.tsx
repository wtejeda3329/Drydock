import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {FishIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {TextField} from '../TextField/TextField';
import {Modal, ModalCard, type ModalWidth} from './Modal';

const WIDTHS: ModalWidth[] = ["narrow", "normal", "wide"];

const meta: Meta<typeof Modal> = {
    title: "Components/Universal/Modal & Drawer/Modal",
    component: Modal,
    args: {
        width: "normal",
        title: "Card Title",
        description: "Put whatever content you want in here",
        cancel: {label: "Action"},
        confirm: {label: "Action"},
        dismissible: true,
        icon: FishIcon,
    },
    argTypes: {
        width: {control: "select", options: WIDTHS},
        tint: {control: "inline-radio", options: ["brand", "neutral"]},
        overlay: {control: "boolean"},
        pill: {control: "boolean"},
        title: {control: "text"},
        description: {control: "text"},
        dismissible: {control: "boolean"},
        disablePointerDismissal: {control: "boolean"},
        icon: {control: false},
        cancel: {control: false},
        confirm: {control: false},
        footer: {control: false},
        trigger: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => <Modal {...args} trigger={<Button hierarchy="secondary">Open the modal</Button>} />,
};

export default meta;

type Story = StoryObj<typeof Modal>;

/** Click the trigger. Escape, the ×, the scrim and either button close it. */
export const Playground: Story = {};

export const Widths: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 12, flexWrap: "wrap"}}>
            {WIDTHS.map((width) => (
                <Modal key={width} {...args} width={width} trigger={<Button hierarchy="secondary">{width}</Button>} />
            ))}
        </div>
    ),
};

function ControlledExample() {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [saved, setSaved] = useState<string | null>(null);
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Button hierarchy="secondary" onClick={() => setOpen(true)}>
                Rename Watchlist
            </Button>
            <Modal open={open} onOpenChange={setOpen} title="Rename Watchlist" cancel={{label: "Cancel"}} confirm={{label: "Save", onClick: () => setSaved(name)}}>
                <TextField label="Name" value={name} onValueChange={setName} placeholder="My markets" />
            </Modal>
            <span className="body-lg text-text-secondary">saved: {saved ?? "—"}</span>
        </div>
    );
}

/** `open` / `onOpenChange` with your own trigger and body content. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** `disablePointerDismissal` keeps the modal open when the scrim is clicked. */
export const NoScrimDismiss: Story = {
    args: {disablePointerDismissal: true, title: "Finish this first"},
};

/** The panel without the dialog behavior — `ModalCard`. */
export const Card: StoryObj<typeof ModalCard> = {
    render: () => (
        <div style={{width: 600}}>
            <ModalCard icon={FishIcon} title="Card Title" description="Put whatever content you want in here" cancel={{label: "Action"}} confirm={{label: "Action"}} onDismiss={() => {}} />
        </div>
    ),
};

/** The complete Figma set, rendered as cards. */
export const Matrix: StoryObj<typeof ModalCard> = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 24, padding: 24, justifyItems: "start"}}>
            {WIDTHS.map((width) => (
                <ModalCard key={width} width={width} icon={FishIcon} title="Card Title" description="Put whatever content you want in here" cancel={{label: "Action"}} confirm={{label: "Action"}} onDismiss={() => {}} />
            ))}
        </div>
    ),
};

/**
 * **Tint.** `brand` (default) is right when the dialog IS the brand talking
 * — a subscribe flow, a plan picker. `neutral` takes it out, for a dense or
 * workaday panel (Tej, 2026-09-22). Three things move and no others: the
 * fill, the stroke, and the header's icon disc — the last of which is why
 * this is a prop and not a `className`.
 */
export const Tints: StoryObj<typeof ModalCard> = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 24, padding: 24, justifyItems: "start"}}>
            {(["brand", "neutral"] as const).map((tint) => (
                <ModalCard
                    key={tint}
                    tint={tint}
                    overlay
                    icon={FishIcon}
                    title={`${tint[0].toUpperCase()}${tint.slice(1)} tint`}
                    description="Put whatever content you want in here"
                    cancel={{label: "Action"}}
                    confirm={{label: "Action"}}
                    onDismiss={() => {}}
                />
            ))}
        </div>
    ),
};

/**
 * **Pill footers.** Size and hierarchy were always good defaults; the SHAPE
 * was an assumption. A product whose button language is pill could not use
 * `cancel`/`confirm` at all — it had to hand-build a `footer` and re-derive
 * size, hierarchy and spacing, which is how dialog buttons drift.
 */
export const PillFooter: StoryObj<typeof ModalCard> = {
    render: () => (
        <div style={{width: 600}}>
            <ModalCard pill icon={FishIcon} title="Pill footer" description="The same buttons, the product's own shape." cancel={{label: "Cancel"}} confirm={{label: "Confirm"}} onDismiss={() => {}} />
        </div>
    ),
};

/**
 * **`overlay={false}` is real glass.** Over a scrim the panel wants the
 * opaque base — the 10 % tint alone lets the dark ink through and greys it
 * out in light mode. On a page, the glass is the point.
 */
export const Glass: StoryObj<typeof ModalCard> = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{padding: 24, background: "linear-gradient(120deg, var(--dd-primary-action), var(--dd-surface-elevation-3))"}}>
            <div style={{width: 600}}>
                <ModalCard icon={FishIcon} title="Glass" description="No opaque base, so the backdrop blur has something to do." cancel={{label: "Action"}} confirm={{label: "Action"}} onDismiss={() => {}} />
            </div>
        </div>
    ),
};
