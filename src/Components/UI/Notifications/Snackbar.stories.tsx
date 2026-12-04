import {useEffect, useRef} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor, within} from 'storybook/test';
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

/**
 * Transient toasts: `SnackbarProvider` + `useSnackbar().show(...)`. Press a few: they sit behind the newest, and
 * open into a column while the pointer or keyboard focus is on the stack, which also pauses their timers. Swipe or
 * press × to dismiss.
 */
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

/** Three that stay, oldest first, so the newest ("Market saved") is in front. */
const STACK = [
    {id: "stack-warning", reason: "warning", title: "Market closes in 5 minutes"},
    {id: "stack-success", reason: "success", title: "Trade placed", description: "You'll be notified when it settles."},
    {id: "stack-info", reason: "info", title: "Market saved", description: "It's in your watchlist now.", action: {label: "Undo"}},
] as const;

/**
 * Shows the three. `open` also opens the stack as a pointer would, so the docs page (where a story's play function
 * doesn't run) shows it open: the stack opens on the pointer moving over it, so that is what it is sent.
 */
function ShowStack({open = false}: {open?: boolean}) {
    const snackbar = useSnackbar();
    const shown = useRef(false);
    useEffect(() => {
        if (shown.current) return;
        shown.current = true;
        for (const toast of STACK) snackbar.show({...toast, timeout: 0});
        if (!open) return;
        const frame = requestAnimationFrame(() =>
            document.querySelector('[aria-label="Notifications"]')?.dispatchEvent(new MouseEvent("mousemove", {bubbles: true})),
        );
        return () => cancelAnimationFrame(frame);
    }, [snackbar, open]);
    return null;
}

/** A fixed stack has to be framed to be seen in the docs: its own page there, tall enough for the open column. */
const stackFrame = {layout: "fullscreen", docs: {story: {inline: false, height: 320}}} as const;

/**
 * Several at once: the newest in front, the others behind it, each a step smaller and showing only its edge. What
 * was at the bottom of the page stays reachable.
 */
export const Stacked: Story = {
    parameters: stackFrame,
    render: () => (
        <SnackbarProvider>
            <div style={{minHeight: 280}} />
            <ShowStack />
        </SnackbarProvider>
    ),
};

/** Hover or focus the stack and it opens into a column, every toast readable and its timer paused. */
export const StackedOpen: Story = {
    parameters: stackFrame,
    render: () => (
        <SnackbarProvider>
            <div style={{minHeight: 280}} />
            <ShowStack open />
        </SnackbarProvider>
    ),
    play: async ({canvasElement}) => {
        const page = within(canvasElement.ownerDocument.body);
        const front = await page.findByRole("dialog", {name: "Market saved"});
        const behind = page.getByRole("dialog", {name: "Trade placed"});
        // The pointer leaves: closed. The one behind is laid out at the front one's height, then drawn a step smaller.
        await userEvent.hover(canvasElement);
        await userEvent.unhover(front);
        await waitFor(() => expect(behind).not.toHaveAttribute("data-expanded"));
        await waitFor(() => expect(behind.offsetHeight).toBe(front.offsetHeight));
        await waitFor(() => expect(behind.getBoundingClientRect().width).toBeLessThan(front.getBoundingClientRect().width));
        // The pointer comes back: open.
        await userEvent.hover(front);
        await waitFor(() => expect(behind).toHaveAttribute("data-expanded"));
        // Open: a column, nothing over anything else.
        await waitFor(() => expect(behind.getBoundingClientRect().bottom).toBeLessThanOrEqual(front.getBoundingClientRect().top));
        const last = page.getByRole("dialog", {name: "Market closes in 5 minutes"});
        await waitFor(() => expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(behind.getBoundingClientRect().top));
    },
};

/** `stacked={false}`: the plain column, every toast in full all the time. */
export const ToastsInAColumn: Story = {
    parameters: stackFrame,
    render: () => (
        <SnackbarProvider stacked={false}>
            <div style={{minHeight: 280}} />
            <ShowStack />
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
