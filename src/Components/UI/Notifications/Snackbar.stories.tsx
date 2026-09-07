import type {Meta, StoryObj} from '@storybook/react-vite';
import {Button} from '../Button/Button';
import {NOTIFICATION_REASONS} from './Notification';
import {Snackbar, SnackbarProvider, useSnackbar} from './Snackbar';

const col = {display: "grid", gap: 16, width: 600} as const;

const meta: Meta<typeof Snackbar> = {
    title: "Components/Universal/Notifications/Snackbar",
    component: Snackbar,
    args: {
        reason: "info",
        title: "This is a snackbar",
        description: "This is example copy for subtext.",
        action: {label: "Action"},
        onDismiss: () => {},
    },
    argTypes: {
        reason: {control: "select", options: NOTIFICATION_REASONS},
        title: {control: "text"},
        description: {control: "text"},
        icon: {control: false},
        action: {control: false},
        onDismiss: {control: false},
    },
    render: (args) => (
        <div style={{width: 600}}>
            <Snackbar {...args} />
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof Snackbar>;

/** The inline snackbar — a persistent message you place yourself. */
export const Playground: Story = {};

export const Reasons: Story = {
    render: (args) => (
        <div style={col}>
            {NOTIFICATION_REASONS.map((reason) => (
                <Snackbar key={reason} {...args} reason={reason} />
            ))}
        </div>
    ),
};

export const TitleOnly: Story = {
    args: {description: undefined},
};

export const NoAction: Story = {
    args: {action: undefined},
};

function ToastDemo() {
    const snackbar = useSnackbar();
    return (
        <div style={{display: "flex", gap: 12, flexWrap: "wrap"}}>
            <Button hierarchy="secondary" onClick={() => snackbar.show({title: "Market saved", description: "It's in your watchlist now.", action: {label: "Undo"}})}>
                Info
            </Button>
            <Button hierarchy="secondary" onClick={() => snackbar.show({reason: "error", title: "Couldn't place the trade", description: "Your balance is too low.", priority: "high", action: {label: "Deposit"}})}>
                Error
            </Button>
            <Button hierarchy="secondary" onClick={() => snackbar.show({reason: "warning", title: "Market closes in 5 minutes", timeout: 0})}>
                Warning (sticky)
            </Button>
            <Button hierarchy="secondary" onClick={() => snackbar.show({reason: "success", title: "Trade placed", description: "You'll be notified when it settles."})}>
                Success
            </Button>
        </div>
    );
}

/** Transient toasts: `SnackbarProvider` + `useSnackbar().show(...)`. Hover or focus a toast to pause its timer; swipe or press × to dismiss. */
export const Toasts: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <SnackbarProvider>
            <div style={{padding: 24, minHeight: 400}}>
                <ToastDemo />
            </div>
        </SnackbarProvider>
    ),
};

/** The stack can live at any corner. */
export const ToastsTopEnd: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <SnackbarProvider position="top-end">
            <div style={{padding: 24, minHeight: 400}}>
                <ToastDemo />
            </div>
        </SnackbarProvider>
    ),
};

/** The complete Figma set. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 16, padding: 24, width: 648}}>
            {NOTIFICATION_REASONS.map((reason) => (
                <Snackbar key={reason} reason={reason} title="This is a snackbar" description="This is example copy for subtext." action={{label: "Action"}} onDismiss={() => {}} />
            ))}
        </div>
    ),
};
