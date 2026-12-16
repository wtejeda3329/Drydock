import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor, within} from 'storybook/test';
import {Button} from '../Button/Button';
import {AlertDialogue, AlertDialogueCard} from './AlertDialogue';
import {NOTIFICATION_REASONS} from './Notification';

const meta: Meta<typeof AlertDialogue> = {
    title: "Components/Universal/Notifications/Alert Dialogue",
    component: AlertDialogue,
    args: {
        reason: "info",
        title: "This Is an Alert Dialogue",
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
                title="Delete This Watchlist?"
                description="The 12 markets in it stay where they are; only the list goes."
                cancel={{label: "Keep It", onClick: () => setResult("kept")}}
                confirm={{label: "Delete", onClick: () => setResult("deleted")}}
            />
            <span className="body-sm text-text-secondary">result: {result ?? "—"}</span>
        </div>
    );
}

/** `open` / `onOpenChange` with your own trigger; the buttons report through their `onClick`s. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

export const ConfirmOnly: Story = {
    args: {cancel: false, confirm: {label: "Got It"}, reason: "success", title: "Trade Placed", description: "You'll be notified when it settles."},
};

/** The panel without the dialog behavior — `AlertDialogueCard`. */
export const Card: StoryObj<typeof AlertDialogueCard> = {
    render: () => (
        <div style={{width: 598}}>
            <AlertDialogueCard reason="warning" title="This Is an Alert Dialogue" description="This is example copy for subtext." cancel={{label: "Action"}} confirm={{label: "Action"}} onDismiss={() => {}} />
        </div>
    ),
};

/** The title's words all sit inside its own box, and that box inside the panel. */
async function fitsIn(title: HTMLElement, panel: HTMLElement) {
    const t = title.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    await expect(`${title.scrollWidth} ≤ ${title.clientWidth}`).toBe(`${Math.min(title.scrollWidth, title.clientWidth)} ≤ ${title.clientWidth}`);
    await expect(t.left).toBeGreaterThanOrEqual(p.left);
    await expect(t.right).toBeLessThanOrEqual(p.right);
    await expect(t.height).toBeGreaterThan(parseFloat(getComputedStyle(title).lineHeight) * 1.5);
}

/** A title with no spaces to wrap at breaks onto the next line, inside the
 * panel (Tej, 2026-12-15: a file name in Dock ran off a dialog's edge). */
export const LongTitle: StoryObj<typeof AlertDialogueCard> = {
    render: () => (
        <div style={{width: 360}}>
            <AlertDialogueCard reason="warning" title="Delete_Itinerary_2027_Lisbon_Porto_Final_Draft.pdf?" description="It goes to the Trash." cancel={{label: "Cancel"}} confirm={{label: "Delete"}} onDismiss={() => {}} />
        </div>
    ),
    tags: ["!autodocs"],
    play: async ({canvasElement, canvas}) => {
        const panel = canvasElement.querySelector<HTMLElement>("div[style] > div")!;
        await fitsIn(canvas.getByText(/^Delete_Itinerary/), panel);
    },
};

/** The same in the dialog itself, its title Base UI's `AlertDialog.Title`. */
export const LongTitleOpen: Story = {
    args: {title: "Delete_Itinerary_2027_Lisbon_Porto_Final_Draft_Revised_Again.pdf?"},
    tags: ["!dev", "!autodocs"],
    play: async ({canvas}) => {
        await userEvent.click(canvas.getByRole("button", {name: "Open the dialogue"}));
        const dialog = await waitFor(() => within(document.body).getByRole("alertdialog"));
        await fitsIn(within(dialog).getByRole("heading", {name: /^Delete_Itinerary/}), dialog);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(within(document.body).queryByRole("alertdialog")).toBeNull());
    },
};

/** The complete Figma set, rendered as cards. */
export const Matrix: StoryObj<typeof AlertDialogueCard> = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 24, padding: 24, width: 646}}>
            {NOTIFICATION_REASONS.map((reason) => (
                <AlertDialogueCard key={reason} reason={reason} title="This Is an Alert Dialogue" description="This is example copy for subtext." cancel={{label: "Action"}} confirm={{label: "Action"}} onDismiss={() => {}} />
            ))}
        </div>
    ),
};
