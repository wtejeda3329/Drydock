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
                Rename watchlist
            </Button>
            <Modal open={open} onOpenChange={setOpen} title="Rename watchlist" cancel={{label: "Cancel"}} confirm={{label: "Save", onClick: () => setSaved(name)}}>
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

/** The panel without the dialog behaviour — `ModalCard`. */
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
