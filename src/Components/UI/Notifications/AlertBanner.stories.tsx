import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Button} from '../Button/Button';
import {AlertBanner} from './AlertBanner';
import {NOTIFICATION_REASONS} from './Notification';

const col = {display: "grid", gap: 16, width: 600} as const;

const meta: Meta<typeof AlertBanner> = {
    title: "Components/Universal/Notifications/Alert Banner",
    component: AlertBanner,
    args: {
        reason: "info",
        title: "This is an alert banner",
        description: "This is example copy for subtext.",
        action: {label: "Action"},
        dismissible: true,
    },
    argTypes: {
        reason: {control: "select", options: NOTIFICATION_REASONS},
        title: {control: "text"},
        description: {control: "text"},
        dismissible: {control: "boolean"},
        icon: {control: false},
        action: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => (
        <div style={{width: 600}}>
            <AlertBanner {...args} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof AlertBanner>;

export const Playground: Story = {};

export const Reasons: Story = {
    render: (args) => (
        <div style={col}>
            {NOTIFICATION_REASONS.map((reason) => (
                <AlertBanner key={reason} {...args} reason={reason} />
            ))}
        </div>
    ),
};

export const NotDismissible: Story = {
    args: {dismissible: false},
};

function ControlledExample() {
    const [open, setOpen] = useState(true);
    return (
        <div style={col}>
            <AlertBanner reason="warning" title="Markets are closed" description="Trading resumes at 9:30 AM ET." open={open} onOpenChange={setOpen} action={{label: "Details"}} />
            {!open && <Button hierarchy="secondary" onClick={() => setOpen(true)}>Show the banner again</Button>}
        </div>
    );
}

/** Uncontrolled banners remove themselves when dismissed; `open` / `onOpenChange` put you in charge. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** Docked under a bar, edge to edge — the banner has no radius so it can sit flush. */
export const Docked: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div>
            <div className="flex h-[64px] items-center border-b border-stroke-subtle bg-surface-elevation-0 px-xl header-sm-semibold">App bar</div>
            <AlertBanner reason="error" title="We couldn't reach the exchange" description="Prices may be stale. Retrying automatically." action={{label: "Retry now"}} />
        </div>
    ),
};

/** The complete Figma set. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 16, padding: 24, width: 648}}>
            {NOTIFICATION_REASONS.map((reason) => (
                <AlertBanner key={reason} reason={reason} title="This is an alert banner" description="This is example copy for subtext." action={{label: "Action"}} />
            ))}
        </div>
    ),
};
