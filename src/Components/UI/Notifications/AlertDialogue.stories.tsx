import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Button} from '../Button/Button';
import {AlertDialogue, AlertDialogueCard} from './AlertDialogue';
import {NOTIFICATION_REASONS} from './Notification';

const meta: Meta<typeof AlertDialogue> = {
    title: "Components/Universal/Notifications/Alert Dialogue",
    component: AlertDialogue,
    args: {
        reason: "info",
        title: "This is an alert dialogue",
        description: "This is example copy for subtext.",
        cancel: {label: "Action"},
        confirm: {label: "Action"},
        dismissible: true,
    },
    argTypes: {
        reason: {control: "select", options: NOTIFICATION_REASONS},
        title: {control: "text"},
        description: {control: "text"},
        dismissible: {control: "boolean"},
        icon: {control: false},
        cancel: {control: false},
        confirm: {control: false},
        trigger: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => <AlertDialogue {...args} trigger={<Button hierarchy="secondary">Open the dialogue</Button>} />,
};

export default meta;

type Story = StoryObj<typeof AlertDialogue>;

/** Click the trigger. Escape, the × and either button close it; the scrim does not. */
export const Playground: Story = {};

export const Reasons: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 12, flexWrap: "wrap"}}>
            {NOTIFICATION_REASONS.map((reason) => (
                <AlertDialogue key={reason} {...args} reason={reason} trigger={<Button hierarchy="secondary">{reason}</Button>} />
            ))}
        </div>
    ),
};

function ControlledExample() {
    const [open, setOpen] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Button hierarchy="secondary" destructive onClick={() => setOpen(true)}>
                Delete watchlist
            </Button>
            <AlertDialogue
                open={open}
                onOpenChange={setOpen}
                reason="error"
                title="Delete this watchlist?"
                description="The 12 markets in it stay where they are; only the list goes."
                cancel={{label: "Keep it", onClick: () => setResult("kept")}}
                confirm={{label: "Delete", onClick: () => setResult("deleted")}}
            />
            <span className="body-lg text-text-secondary">result: {result ?? "—"}</span>
        </div>
    );
}

/** `open` / `onOpenChange` with your own trigger; the buttons report through their `onClick`s. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

export const ConfirmOnly: Story = {
    args: {cancel: false, confirm: {label: "Got it"}, reason: "success", title: "Trade placed", description: "You'll be notified when it settles."},
};

/** The panel without the dialog behaviour — `AlertDialogueCard`. */
export const Card: StoryObj<typeof AlertDialogueCard> = {
    render: () => (
        <div style={{width: 598}}>
            <AlertDialogueCard reason="warning" title="This is an alert dialogue" description="This is example copy for subtext." cancel={{label: "Action"}} confirm={{label: "Action"}} onDismiss={() => {}} />
        </div>
    ),
};

/** The complete Figma set, rendered as cards. */
export const Matrix: StoryObj<typeof AlertDialogueCard> = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 24, padding: 24, width: 646}}>
            {NOTIFICATION_REASONS.map((reason) => (
                <AlertDialogueCard key={reason} reason={reason} title="This is an alert dialogue" description="This is example copy for subtext." cancel={{label: "Action"}} confirm={{label: "Action"}} onDismiss={() => {}} />
            ))}
        </div>
    ),
};
