import {useEffect, useRef} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor, within} from 'storybook/test';
import {ChartLineUpIcon, HouseIcon, MagnifyingGlassIcon, UserCircleIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {BottomNav, BottomNavItem} from '../Navigation/BottomNav';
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

const TABS = [
    {label: "Home", icon: HouseIcon},
    {label: "Markets", icon: ChartLineUpIcon},
    {label: "Search", icon: MagnifyingGlassIcon},
    {label: "Account", icon: UserCircleIcon},
];

/**
 * Over a docked `BottomNav` the stack sits `xl` above the bar's top, never over the tabs (Tej, 2026-12-08): the
 * bar says how much of the screen it covers. Nothing is set on the provider.
 */
export const AboveABottomNav: Story = {
    // The tabs at rest are `text-disabled` by design (see BottomNav's stories): not this story's to flag.
    parameters: {...stackFrame, a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}}},
    render: () => (
        <SnackbarProvider>
            <div style={{minHeight: 280}} />
            <BottomNav className="fixed inset-x-0 bottom-0" safeArea={false}>
                {TABS.map((tab, i) => (
                    <BottomNavItem key={tab.label} icon={tab.icon} href="#" active={i === 0}>
                        {tab.label}
                    </BottomNavItem>
                ))}
            </BottomNav>
            <ShowStack />
        </SnackbarProvider>
    ),
    play: async () => {
        const bar = document.querySelector('nav[aria-label="Primary"]') as HTMLElement;
        const stack = document.querySelector('[aria-label="Notifications"]') as HTMLElement;
        await waitFor(() => expect(stack.childElementCount).toBeGreaterThan(0));
        // What `xl` is here, measured: the spacing tokens belong to the brand's scope.
        const probe = document.createElement("div");
        probe.style.height = "var(--spacing-xl)";
        stack.parentElement?.append(probe);
        const xl = probe.getBoundingClientRect().height;
        probe.remove();
        // The bar says how much of the screen it covers, and the stack's box ends `xl` above the bar's top.
        const covered = parseFloat(document.documentElement.style.getPropertyValue("--dd-bottom-nav-inset"));
        await expect(Math.abs(covered - bar.getBoundingClientRect().height)).toBeLessThan(0.5);
        await expect(xl).toBeGreaterThan(0);
        await expect(Math.abs(bar.getBoundingClientRect().top - stack.getBoundingClientRect().bottom - xl)).toBeLessThan(1);
    },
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

/**
 * `stacked={false}` keeps to `limit` too: past it the oldest toast goes, until one in front of it leaves. It used to
 * stay on screen, inert, its buttons dead to a click. Not in the sidebar.
 */
export const ColumnKeepsToTheLimit: Story = {
    parameters: stackFrame,
    tags: ["!dev", "!autodocs"],
    render: () => (
        <SnackbarProvider stacked={false} limit={2}>
            <div style={{minHeight: 280}} />
            <ShowStack />
        </SnackbarProvider>
    ),
    play: async ({canvasElement}) => {
        const page = within(canvasElement.ownerDocument.body);
        await page.findByRole("dialog", {name: "Market saved"});
        await waitFor(() => expect(page.getByRole("dialog", {name: "Trade placed"})).toBeVisible());
        // The oldest, past the limit of two: not shown, and no room kept for it in the column.
        const oldest = canvasElement.ownerDocument.querySelector("[data-limited]") as HTMLElement;
        await expect(oldest.textContent).toContain("Market closes in 5 minutes");
        await waitFor(() => expect(oldest).not.toBeVisible());
        await expect(oldest.getBoundingClientRect().height).toBe(0);
        // The one in front leaves: the oldest is back, and its buttons work. (Base UI keeps a toast's × out of the
        // accessibility tree until the stack is hovered or focused, so it is found by its label.)
        await userEvent.click(page.getByRole("dialog", {name: "Market saved"}).querySelector('button[aria-label="Dismiss"]')!);
        await waitFor(() => expect(page.getByRole("dialog", {name: "Market closes in 5 minutes"})).toBeVisible());
        await expect(page.getByRole("dialog", {name: "Market closes in 5 minutes"})).not.toHaveAttribute("data-limited");
    },
};

/** Shows one sticky toast with everything set, and changes only its title. */
function UpdateOneThing() {
    const snackbar = useSnackbar();
    const shown = useRef(false);
    useEffect(() => {
        if (shown.current) return;
        shown.current = true;
        snackbar.show({
            id: "update-one-thing",
            reason: "warning",
            title: "Market closes in 5 minutes",
            description: "Place your trade before it does.",
            icon: HouseIcon,
            action: {label: "Trade"},
            timeout: 0,
        });
    }, [snackbar]);
    return (
        <Button hierarchy="secondary" onClick={() => snackbar.update("update-one-thing", {title: "Market closes in 1 minute"})}>
            Rename
        </Button>
    );
}

/**
 * `useSnackbar().update(id, {...})` changes what it's given and nothing else. It used to erase every option it wasn't
 * given (the reason, the caption, the icon, the action) and re-arm the 5 s timer on a toast that was meant to stay.
 * Not in the sidebar.
 */
export const UpdateChangesOnlyWhatItsGiven: Story = {
    parameters: stackFrame,
    tags: ["!dev", "!autodocs"],
    render: () => (
        // A short timeout, so a toast that was wrongly re-armed is gone well inside the test.
        <SnackbarProvider timeout={300}>
            <div style={{padding: 24, minHeight: 280}}>
                <UpdateOneThing />
            </div>
        </SnackbarProvider>
    ),
    play: async ({canvas, canvasElement}) => {
        const page = within(canvasElement.ownerDocument.body);
        const before = await page.findByRole("dialog", {name: "Market closes in 5 minutes"});
        const look = before.className;
        const icon = before.querySelector("svg")!.outerHTML;
        await userEvent.click(canvas.getByRole("button", {name: "Rename"}));
        const after = await page.findByRole("dialog", {name: "Market closes in 1 minute"});
        await expect(after.className, "the reason stays").toBe(look);
        await expect(after.querySelector("svg")!.outerHTML, "the icon stays").toBe(icon);
        await expect(within(after).getByText("Place your trade before it does."), "the caption stays").toBeInTheDocument();
        await expect(within(after).getByRole("button", {name: "Trade"}), "the action stays").toBeInTheDocument();
        // Still sticky: well past the provider's timeout, it's there.
        await new Promise((resolve) => setTimeout(resolve, 900));
        await expect(page.getByRole("dialog", {name: "Market closes in 1 minute"}), "the timer isn't re-armed").not.toHaveAttribute("data-ending-style");
        await expect(page.getByRole("dialog", {name: "Market closes in 1 minute"})).toBeVisible();
    },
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
