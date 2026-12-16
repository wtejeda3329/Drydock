import {type ComponentProps, forwardRef, type ReactElement, type ReactNode, type RefObject, useEffect, useImperativeHandle, useRef} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {ArrowLeftIcon, XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {TokenScopeMarker, useTokenScope} from '../../../lib/tokenScope'
import {useKeyboardScroll} from '../../../lib/useKeyboardScroll'
import {useScrollFade} from '../../../lib/useScrollFade'
import {Button} from '../Button/Button'
import {IconButton} from '../IconButton/IconButton'
import {glassBase, tintedSurface, type SurfaceTint} from '../Card/Card'
import type {NotificationAction} from '../Notifications/Notification'
import {scrimStyles, type ScrimWeight} from '../Scrim/Scrim'

/**
 * Modal — mirrors the Figma `Modal` set (Width: Narrow · Normal · Wide —
 * 400 / 600 / 800) on the Card glass surface: a header row (optional 40px
 * icon disc, title, ×), the body, and a footer with the generic secondary
 * `cancel` and primary `confirm` buttons.
 *
 * Built on Base UI Dialog: `role="dialog"`, modal focus trap, labeled by
 * the title and described by `description`, Escape / × / scrim click close
 * it (pass `disablePointerDismissal` to keep it open), focus returns to the
 * trigger. `ModalCard` is the same panel without the dialog behavior.
 */
export const modalWidths = {narrow: 400, normal: 600, wide: 800} as const
export type ModalWidth = keyof typeof modalWidths

/**
 * ⚠️ `mist-shadow-md`, not `lg`. Both Modal and Drawer arrived with the
 * heaviest shadow in the scale and neither wants it: a modal is one step
 * off the page (Tej, 2026-09-22). The blur rides with the shadow — see
 * `glassBase` — so this is also what sets the panel's backdrop blur, at 8px
 * instead of 12. A modal keeps its shadow; a Drawer has none since 2026-12-11
 * (Tej: "They can stay in the modals though").
 */
export const modalStyles = cva(
    ["relative flex w-full flex-col gap-xs rounded-md px-xl py-density-md text-left", glassBase, "mist-shadow-md"],
    {
        variants: {
            width: {
                narrow: "max-w-[400px]",
                normal: "max-w-[600px]",
                wide: "max-w-[800px]",
            },
        },
        defaultVariants: {width: "normal"},
    },
)

/**
 * The scrim behind every Drydock dialog, at the weight asked for: the `Scrim`
 * component's tint and blur, plus the fade in and out.
 *
 * Blur on a scrim (Tej, 2026-09-22): dimming alone leaves the type behind it
 * legible, and legible type reads as something you are meant to be looking
 * at. The amount per weight now comes from Figma's Scrim (2026-10-18).
 */
export const dialogScrim = (weight: ScrimWeight = "medium") =>
    cn(
        "fixed z-50 transition-opacity duration-300 data-starting-style:opacity-0 data-ending-style:opacity-0",
        scrimStyles({weight}),
    )

/** The medium dialog scrim. Kept for anything that imported it; prefer `dialogScrim(weight)`. */
export const dialogBackdrop = dialogScrim("medium")

export type ModalVariantProps = VariantProps<typeof modalStyles>

/** Shared frame pieces — Modal and Drawer are the same card in different places. */
export function DialogHeader({
    icon: HeaderIcon,
    title,
    close,
    actions,
    back,
    tint = "brand",
}: {
    icon?: Icon
    title: ReactNode
    close?: ReactNode
    /** Icon buttons left of the × (see `Modal`'s `actions`). */
    actions?: ReactNode
    /** The step's back button. It takes the icon disc's place: a step has a way back, not a mark. */
    back?: ReactNode
    tint?: SurfaceTint
}) {
    return (
        <div className="flex items-center gap-xs">
            {back}
            {!back && HeaderIcon && (
                <span
                    className={cn(
                        "relative flex size-[32px] shrink-0 items-center justify-center rounded-pill border backdrop-blur-[6px] mist-shadow-xs after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_8px_var(--dd-surface-transparent-10-inverted)]",
                        // ⚠️ The disc is the one part of a neutral panel a
                        // `className` cannot reach, which is why this wants a
                        // prop rather than a longer override string. Same step
                        // of the neutral ramp as the brand one uses of its own.
                        tint === "neutral"
                            ? "border-surface-transparent-neutral-10 bg-surface-transparent-neutral-10"
                            : "border-surface-transparent-primary-10-inverted bg-surface-transparent-primary-10-inverted",
                    )}
                    aria-hidden
                >
                    <HeaderIcon size={18} weight="light" className={tint === "neutral" ? "text-text-primary" : "text-primary-contrast"} />
                </span>
            )}
            {/* ⚠️ `wrap-anywhere`: a title with no spaces to wrap at (a file name,
                "Resume_2026_…_Branch.pdf Info") breaks onto the next line instead
                of running under the × and off the panel (Tej, 2026-12-15). Words
                with spaces still wrap at their spaces. */}
            <div className="min-w-0 flex-1 header-xl-semibold wrap-anywhere">{title}</div>
            {actions}
            {close}
        </div>
    )
}

export function DialogBody({className, children, ref, ...props}: ComponentProps<"div">) {
    // ⚠️ The body is the one thing that scrolls, between a header and a footer
    // that stay put — so where it is cut off, it FADES out instead of ending
    // in a hard line under the title or over the buttons (Tej, 2026-12-05:
    // "the drawers should have the gradient fade for scroll frames between
    // pinned content"). Only a clipped edge fades: a body that fits, or one
    // scrolled to its end, is never dimmed. Modal, Drawer and Sheet all get
    // it here.
    const inner = useRef<HTMLDivElement>(null)
    useImperativeHandle(ref, () => inner.current as HTMLDivElement)
    useScrollFade(inner)
    // ⚠️ A body that is cut off and holds only words has nothing a keyboard
    // can land on, so nothing scrolls it: then, and only then, the body is a
    // Tab stop itself and the arrow keys move it (`useKeyboardScroll`). A
    // form's fields already do that job, and never get the extra stop.
    const keyboardScrolls = useKeyboardScroll(inner)
    return (
        <div
            ref={inner}
            tabIndex={keyboardScrolls ? 0 : undefined}
            // ⚠️ `body-md` (16px), where this was `body-sm` (14). A dialog is
            // usually asking somebody to read something and then decide —
            // 14px is the size for a helper line under a field, not for the
            // body of a question (Tej, 2026-09-24).
            className={cn(
                "flex min-h-0 flex-col gap-density-xs overflow-y-auto overscroll-contain scroll-fade py-density-md body-md text-text-primary",
                // The ring sits inside the box: the panel around it clips anything drawn outside.
                "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-ink",
                className,
            )}
            {...props}
        >
            {children}
        </div>
    )
}

export function DialogFooter({
    cancel,
    confirm,
    closeRender,
    pill,
    children,
}: {
    cancel?: NotificationAction | false
    confirm?: NotificationAction
    closeRender?: (button: ReactElement, onClick?: () => void) => ReactNode
    /**
     * ⚠️ Forwarded, where it used to be assumed. Size and hierarchy are good
     * defaults; the SHAPE was not a default so much as an assumption, and a
     * product whose button language is pill could not use `cancel`/`confirm`
     * at all — it had to hand-build a `footer` and re-derive size, hierarchy
     * and spacing, which is how dialog buttons drift a step larger and a
     * shade greener than the system's own (Tej, 2026-09-22).
     */
    pill?: boolean
    children?: ReactNode
}) {
    if (children) return <div className="flex items-center justify-end gap-md">{children}</div>
    if (!cancel && !confirm) return null
    const wrap = (button: ReactElement, onClick?: () => void) => (closeRender ? closeRender(button, onClick) : button)
    return (
        <div className="flex items-center justify-end gap-md">
            {cancel &&
                wrap(
                    <Button hierarchy="secondary" size="sm" generic pill={pill} onClick={closeRender ? undefined : cancel.onClick}>
                        {cancel.label}
                    </Button>,
                    cancel.onClick,
                )}
            {confirm &&
                wrap(
                    <Button hierarchy="primary" size="sm" generic={!confirm.destructive} destructive={confirm.destructive ?? false} pill={pill} onClick={closeRender ? undefined : confirm.onClick}>
                        {confirm.label}
                    </Button>,
                    confirm.onClick,
                )}
        </div>
    )
}

/**
 * ⚠️ `tooltip={false}`. `IconButton` shows a tooltip on focus and a tooltip
 * is a dismissable layer — so Escape closed the TOOLTIP and left the dialog
 * open, and the user's first Escape went nowhere. That is the single most
 * reflexive thing anyone does to a modal.
 *
 * The `aria-label` already says "Close" and the glyph is universally
 * understood, so a tooltip here only repeated the label back.
 */
export const dialogCloseButton = (label: string) => (
    <IconButton hierarchy="tertiary" size="sm" circle generic icon={XIcon} aria-label={label} tooltip={false} />
)

/**
 * The way back from a dialog's second step — the twin of the ×, on the
 * other end of the header: tertiary, small, circle and `generic`, so it is
 * ink rather than brand colour, and with no tooltip for the same Escape
 * reason as the ×.
 */
export const dialogBackButton = (label: string, onClick: () => void) => (
    <IconButton hierarchy="tertiary" size="sm" circle generic icon={ArrowLeftIcon} aria-label={label} tooltip={false} onClick={onClick} />
)

/**
 * Steps — a dialog that leads somewhere moves forward INSIDE itself.
 *
 * When one dialog's job hands off to another (pick an endpoint → ask for a
 * city; change an email → enter the code), closing the first and opening
 * the second throws away where the person was, runs two scrim fades back
 * to back, and leaves no way to change their mind but starting over. So the
 * second is a step of the first: same panel, new title, body and footer,
 * and a back arrow where the icon disc was (Tej, 2026-10-19).
 *
 * Steps are the caller's state; the dialog only draws them. `onBack` shows
 * the arrow and says where it goes. `step` names the step showing, and
 * when it changes focus moves to the panel, so a keyboard or screen reader
 * user is not left on a button that no longer exists and hears the new
 * title. × and Escape still close the WHOLE dialog — back is the arrow.
 */
export type DialogStepProps = {
    /** Shows the back arrow in the header, in place of the icon disc, and runs on press. */
    onBack?: () => void
    /** The back arrow's accessible name. Default "Back". */
    backLabel?: string
    /** Which step is showing. When it changes, focus moves to the panel. */
    step?: string | number
}

/** Moves focus to the panel when `step` changes — not on mount, where Base UI's `initialFocus` already has it. */
export function useStepFocus(step: DialogStepProps["step"], panelRef: RefObject<HTMLElement | null>) {
    const shown = useRef(step)
    useEffect(() => {
        if (shown.current === step) return
        shown.current = step
        panelRef.current?.focus()
    }, [step, panelRef])
}

export type ModalCardProps = Omit<ComponentProps<"div">, "title"> &
    Omit<DialogStepProps, "step"> & {
    width?: ModalWidth
    icon?: Icon
    title: ReactNode
    description?: ReactNode
    cancel?: NotificationAction | false
    confirm?: NotificationAction
    onDismiss?: () => void
    dismissLabel?: string
    /**
     * Icon buttons in the header, left of the × — tertiary, small, circle and
     * `generic`, like it (e.g. a refresh). Give each a `tooltip`: tooltips
     * pass Escape on, so it still closes the dialog (Tej, 2026-10-22).
     */
    actions?: ReactNode
    /** Custom footer (replaces cancel / confirm). */
    footer?: ReactNode
    /**
     * Put the opaque base under the glass, the way `Modal` floats over its scrim. A bare card is pure glass, which
     * reads beautifully on a page but loses contrast over busy or light artwork — the Navigation game's water, say.
     */
    overlay?: boolean
    /**
     * `brand` (default) tints the panel with the primary action; `neutral`
     * takes the brand out of it. See `neutralSurface` in `Card`.
     */
    tint?: SurfaceTint
    /** Pill-shaped footer buttons. */
    pill?: boolean
}

/** The panel on its own — no dialog semantics. */
export const ModalCard = forwardRef<HTMLDivElement, ModalCardProps>(
    (
        {width = "normal", icon, title, description, cancel, confirm, onDismiss, dismissLabel = "Close", actions, onBack, backLabel = "Back", footer, overlay = false, tint = "brand", pill, className, children, ...props},
        ref,
    ) => (
        <div ref={ref} className={cn(modalStyles({width}), tintedSurface(tint, overlay), className)} {...props}>
            <DialogHeader
                icon={icon}
                tint={tint}
                title={title}
                back={onBack && dialogBackButton(backLabel, onBack)}
                actions={actions}
                close={onDismiss && <IconButton hierarchy="tertiary" size="sm" circle generic icon={XIcon} aria-label={dismissLabel} tooltip={false} onClick={onDismiss} />}
            />
            {(description != null || children) && (
                <DialogBody>
                    {description}
                    {children}
                </DialogBody>
            )}
            <DialogFooter cancel={cancel} confirm={confirm} pill={pill}>
                {footer}
            </DialogFooter>
        </div>
    ),
)
ModalCard.displayName = "ModalCard"

export type ModalProps = DialogStepProps & {
    /** The element that opens the modal. It must forward its ref and spread props (every Drydock control does). */
    trigger?: ReactElement
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** Figma Width — 400 / 600 / 800. */
    width?: ModalWidth
    /** 32px icon disc before the title. */
    icon?: Icon
    title: ReactNode
    /** Read to assistive tech as the dialog's description; also the first body line. */
    description?: ReactNode
    /** Body content under the description. */
    children?: ReactNode
    /** Secondary (generic outline) button; closes the modal. */
    cancel?: NotificationAction | false
    /** Primary (generic filled) button; closes the modal after `onClick`. */
    confirm?: NotificationAction
    /** Custom footer (replaces cancel / confirm). */
    footer?: ReactNode
    /** Show the ×. Default true. */
    dismissible?: boolean
    dismissLabel?: string
    /**
     * Icon buttons in the header, left of the × — tertiary, small, circle and
     * `generic`, like it (e.g. a refresh). Give each a `tooltip`: tooltips
     * pass Escape on, so it still closes the dialog (Tej, 2026-10-22).
     */
    actions?: ReactNode
    /** Keep the modal open when the scrim is clicked. */
    disablePointerDismissal?: boolean
    /** Scrim weight — `light`, `medium` (default) or `heavy`. See `Scrim`. */
    scrim?: ScrimWeight
    /**
     * Keep the opaque base under the glass. Default TRUE — over a scrim the
     * 10 % tint alone lets the dark ink bleed through and greys the panel
     * out in light mode.
     *
     * ⚠️ It was hardcoded, which meant the panel paid for `glassBase`'s
     * blur and the mist shadow's blur and could show the result of neither:
     * an opaque fill admits no light, so a backdrop filter behind it does
     * nothing at all. Set `false` for real glass.
     */
    overlay?: boolean
    /**
     * `brand` (default) or `neutral`. The tint is right when the dialog IS
     * the brand talking — a subscribe flow, a plan picker. It is too much on
     * a dense or workaday panel (Tej, 2026-09-22).
     */
    tint?: SurfaceTint
    /** Pill-shaped footer buttons, for products whose button language is pill. */
    pill?: boolean
    /** Extra classes for the panel. */
    className?: string
}

export function Modal({
    trigger,
    open,
    defaultOpen,
    onOpenChange,
    width = "normal",
    icon,
    title,
    description,
    children,
    cancel,
    confirm,
    footer,
    dismissible = true,
    dismissLabel = "Close",
    actions,
    disablePointerDismissal,
    scrim = "medium",
    overlay = true,
    tint = "brand",
    pill,
    onBack,
    backLabel = "Back",
    step,
    className,
}: ModalProps) {
    const [container, triggerRef] = useTokenScope()
    const panelRef = useRef<HTMLDivElement>(null)
    useStepFocus(step, panelRef)
    return (
        <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined} disablePointerDismissal={disablePointerDismissal}>
            {trigger ? <Dialog.Trigger ref={triggerRef} render={trigger} /> : <TokenScopeMarker markerRef={triggerRef} />}
            <Dialog.Portal container={container}>
                <Dialog.Backdrop className={dialogScrim(scrim)} />
                <Dialog.Popup
                    ref={panelRef}
                    // ⚠️ THE PANEL, not the first tabbable thing in it. Base UI
                    // focuses "the first tabbable element inside the popup",
                    // and in this card that is always the × — the header comes
                    // first in the DOM. So every dialog opened with its destroy
                    // button armed: a screen reader announced "Close" before
                    // the title, and a keyboard user's first Enter threw the
                    // dialog away.
                    //
                    // The panel is focusable and is already what Base UI picks
                    // for touch-opened dialogs, so as not to summon a keyboard.
                    initialFocus={panelRef}
                    data-slot="modal"
                    className={cn(
                        modalStyles({width}),
                        tintedSurface(tint, overlay),
                        "fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2*var(--spacing-xl))] -translate-x-1/2 -translate-y-1/2 outline-none",
                        // Never taller than the viewport actually on screen: `svh` measures it with the mobile browser's
                        // chrome showing, so a tall modal no longer runs under Safari's bars. The panel itself does not
                        // scroll — only its body does (below) — so there is one scroller, not a box inside a box, and
                        // the title and the buttons stay put while the content moves (Tej 2026-09-14).
                        // Clear of a phone's status bar and home indicator: the margin is the larger of xl and the top inset.
                        "max-h-[calc(100svh-2*max(var(--spacing-xl),env(safe-area-inset-top,0px)))] overflow-hidden",
                        "transition-[opacity,scale] duration-300 ease-out data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95",
                        className,
                    )}
                >
                    <DialogHeader
                        icon={icon}
                        tint={tint}
                        title={<Dialog.Title className="header-xl-semibold">{title}</Dialog.Title>}
                        back={onBack && dialogBackButton(backLabel, onBack)}
                        actions={actions}
                        close={dismissible && <Dialog.Close render={dialogCloseButton(dismissLabel)} />}
                    />
                    {(description != null || children) && (
                        <DialogBody>
                            {description != null && <Dialog.Description>{description}</Dialog.Description>}
                            {children}
                        </DialogBody>
                    )}
                    <DialogFooter cancel={cancel} confirm={confirm} pill={pill} closeRender={(button, onClick) => <Dialog.Close onClick={onClick} render={button} />}>
                        {footer}
                    </DialogFooter>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
