import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor, within} from 'storybook/test';
import {ArrowClockwiseIcon, EnvelopeSimpleIcon, FishIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {IconButton} from '../IconButton/IconButton';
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
        onBack: {control: false},
        step: {control: false},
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
            <span className="body-sm text-text-secondary">saved: {saved ?? "—"}</span>
        </div>
    );
}

/** `open` / `onOpenChange` with your own trigger and body content. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

function StepsExample() {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState<"confirm" | "code">("confirm");
    const [code, setCode] = useState("");
    const close = () => {
        setOpen(false);
        setStep("confirm");
        setCode("");
    };
    return (
        <Modal
            open={open}
            onOpenChange={(next) => (next ? setOpen(true) : close())}
            trigger={<Button hierarchy="secondary">Change Email</Button>}
            step={step}
            // The second step trades the icon disc for the way back.
            icon={EnvelopeSimpleIcon}
            onBack={step === "code" ? () => setStep("confirm") : undefined}
            title={step === "confirm" ? "Change your email?" : "Enter the Code"}
            description={
                step === "confirm"
                    ? "Your sign-in codes and receipts will go to new@example.com. We’ll send a code there first to make sure it’s yours."
                    : "We sent a six-digit code to new@example.com."
            }
            // ⚠️ A custom footer, not `cancel` / `confirm`: those are close
            // buttons, and the first step's primary must move forward, not close.
            footer={
                step === "confirm" ? (
                    <>
                        <Button hierarchy="secondary" size="sm" generic onClick={close}>
                            Never Mind
                        </Button>
                        <Button hierarchy="primary" size="sm" generic onClick={() => setStep("code")}>
                            Send Code
                        </Button>
                    </>
                ) : (
                    <>
                        <Button hierarchy="secondary" size="sm" generic onClick={close}>
                            Cancel
                        </Button>
                        <Button hierarchy="primary" size="sm" generic disabled={code.length < 6} onClick={close}>
                            Confirm
                        </Button>
                    </>
                )
            }
        >
            {step === "code" && <TextField label="Code" value={code} onValueChange={setCode} placeholder="000000" />}
        </Modal>
    );
}

/**
 * A dialog that leads somewhere steps forward inside itself. `onBack` puts the
 * back arrow where the icon disc was; `step` moves focus to the panel when it
 * changes. × and Escape still close the whole thing.
 */
export const Steps: Story = {
    render: () => <StepsExample />,
};

/** Both steps side by side, as cards. */
export const StepCards: StoryObj<typeof ModalCard> = {
    render: () => (
        <div style={{display: "grid", gap: 24, width: 600}}>
            <ModalCard
                icon={EnvelopeSimpleIcon}
                title="Change your email?"
                description="Step one: the icon disc, the question, and a primary that moves forward."
                cancel={{label: "Never Mind"}}
                confirm={{label: "Send Code"}}
                onDismiss={() => {}}
            />
            <ModalCard
                icon={EnvelopeSimpleIcon}
                onBack={() => {}}
                title="Enter the Code"
                description="Step two: the back arrow takes the disc's place. The × still closes the whole dialog."
                cancel={{label: "Cancel"}}
                confirm={{label: "Confirm"}}
                onDismiss={() => {}}
            />
        </div>
    ),
};

/** `disablePointerDismissal` keeps the modal open when the scrim is clicked. */
/**
 * Header actions: icon buttons left of the ×, styled like it (tertiary, small,
 * circle, `generic`). Each has a tooltip; Escape still closes the dialog in one
 * press, because Drydock tooltips pass Escape on.
 */
export const HeaderActions: Story = {
    args: {
        title: "Join Wi-Fi Network",
        actions: <IconButton hierarchy="tertiary" size="sm" circle generic icon={ArrowClockwiseIcon} aria-label="Scan Again" tooltip="Scan Again" />,
        trigger: <Button hierarchy="secondary">Open</Button>,
        children: <p className="body-sm text-text-secondary">Networks near you appear here.</p>,
    },
};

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

/** The title's words all sit inside its own box, and that box ends before the ×. */
async function fitsBeside(title: HTMLElement, close: HTMLElement) {
    await expect(`${title.scrollWidth} ≤ ${title.clientWidth}`).toBe(`${Math.min(title.scrollWidth, title.clientWidth)} ≤ ${title.clientWidth}`);
    await expect(title.getBoundingClientRect().right).toBeLessThanOrEqual(close.getBoundingClientRect().left);
    // It broke the word: more than one line.
    await expect(title.getBoundingClientRect().height).toBeGreaterThan(parseFloat(getComputedStyle(title).lineHeight) * 1.5);
}

/** A file name has no spaces to wrap at (Tej, 2026-12-15: Dock's Get Info for
 * "Resume_2026_…_Branch.pdf" ran its title under the × and off the panel). A
 * title breaks a long word onto the next line, as the panel's body would; a
 * title with spaces wraps at its spaces, as it always did. */
export const LongTitle: StoryObj<typeof ModalCard> = {
    render: () => (
        <div style={{width: 360}}>
            <ModalCard icon={FishIcon} title="Itinerary_2027_Lisbon_Porto_Final_Draft_Revised.pdf Info" description="Put whatever content you want in here" onDismiss={() => {}} />
        </div>
    ),
    tags: ["!autodocs"],
    play: async ({canvas}) => {
        const close = canvas.getByRole("button", {name: "Close"});
        const title = canvas.getByText(/^Itinerary_2027/);
        await fitsBeside(title, close);
    },
};

/** The same in the dialog itself, its title Base UI's `Dialog.Title`. */
export const LongTitleOpen: Story = {
    args: {width: "narrow", title: "Itinerary_2027_Lisbon_Porto_Final_Draft_Revised.pdf Info"},
    tags: ["!dev", "!autodocs"],
    play: async ({canvas}) => {
        await userEvent.click(canvas.getByRole("button", {name: "Open the modal"}));
        const dialog = await waitFor(() => within(document.body).getByRole("dialog"));
        const title = within(dialog).getByRole("heading", {name: /^Itinerary_2027/});
        await fitsBeside(title, within(dialog).getByRole("button", {name: "Close"}));
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    },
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
