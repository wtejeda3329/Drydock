import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {AlertDialog} from '@base-ui/react/alert-dialog'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {dialogScrim} from '../Modal/Modal'
import type {ScrimWeight} from '../Scrim/Scrim'
import {overlaySurface} from '../Card/Card'
import {TokenScopeMarker, useTokenScope} from '../../../lib/tokenScope'
import {Button} from '../Button/Button'
import {IconButton} from '../IconButton/IconButton'
import {alertDialogueIcon, NotificationCloseButton, NotificationCopy, notificationGenericInfo, notificationSurface, type NotificationAction, type NotificationReason} from './Notification'

/**
 * AlertDialogue — mirrors the Figma `Notification/AlertDialogue` set 1:1
 * (Reason: Info · Error · Warning · Success).
 *
 * A centered 598px card: `corner-md`, `px-xl py-density-5xl`, the reason
 * surface with the Mist Shadow lg and a hairline (`stroke-subtle` for Info,
 * `stroke-neutral-subtle` otherwise). Inside, stacked and centered with
 * `gap-xs`: the reason icon at 48 (Info · Bug · Warning · Trophy, Light),
 * the title + caption block (`pt-density-xs pb-density-md`), and two generic
 * Small buttons `gap-md` apart — secondary (cancel) and primary (confirm; destructive primary for
 * `reason="error"` or `confirm.destructive`, Tej 2026-09-08).
 * A 48px circle × sits in the top-right corner.
 *
 * Built on Base UI AlertDialog: `role="alertdialog"`, modal focus trap,
 * labeled by the title and described by the caption, Escape and the ×
 * close it, clicking the scrim does not (an alert needs an answer), focus
 * returns to the trigger. `AlertDialogueCard` is the same panel without the
 * dialog behavior, for docs and inline use.
 */
export const alertDialogueStyles = cva(
    // ⚠️ `mist-shadow-md`, not `lg`. This is the SMALLEST dialog in the
    // system and it carried the heaviest shadow in the scale (Tej,
    // 2026-09-23).
    ["relative flex w-full flex-col items-center gap-xs rounded-md border px-xl py-density-5xl text-center mist-shadow-md"],
    {
        variants: {
            reason: {
                info: cn(notificationSurface.info, "border-stroke-subtle"),
                error: cn(notificationSurface.error, "border-stroke-neutral-subtle"),
                warning: cn(notificationSurface.warning, "border-stroke-neutral-subtle"),
                success: cn(notificationSurface.success, "border-stroke-neutral-subtle"),
            },
            /** Info on the neutral panel instead of the brand glass (`notificationGenericInfo`). */
            generic: {true: "", false: ""},
        },
        compoundVariants: [{reason: "info", generic: true, className: notificationGenericInfo}],
        defaultVariants: {reason: "info", generic: false},
    },
)

export type AlertDialogueVariantProps = VariantProps<typeof alertDialogueStyles>

/** The 48px × sits `sm` from the top and right edges (Tej 2026-09-07: equal insets; Figma drew 11 / 9). */
const CLOSE_POSITION = "absolute top-sm right-sm"

export type AlertDialogueCardProps = Omit<ComponentProps<"div">, "title"> & {
    /** Figma Reason. */
    /** Info on the neutral panel instead of the brand glass, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    reason?: NotificationReason
    /** Replace the reason's icon. */
    icon?: Icon
    title: ReactNode
    /** Figma "caption copy". */
    description?: ReactNode
    /** Secondary (generic outline) button. */
    cancel?: NotificationAction
    /** Primary (generic filled) button. */
    confirm?: NotificationAction
    /** Show the × and call this when it is pressed. */
    onDismiss?: () => void
    dismissLabel?: string
}

/** The panel on its own — no dialog semantics. */
export const AlertDialogueCard = forwardRef<HTMLDivElement, AlertDialogueCardProps>(
    ({reason = "info", generic = false, icon, title, description, cancel, confirm, onDismiss, dismissLabel = "Close", className, ...props}, ref) => {
        const ReasonIcon = icon ?? alertDialogueIcon[reason]
        return (
            <div ref={ref} className={cn(alertDialogueStyles({reason, generic}), className)} {...props}>
                <ReasonIcon size={48} weight="light" className="shrink-0" aria-hidden />
                <NotificationCopy title={title} description={description} center />
                {(cancel || confirm) && (
                    <div className="flex items-center justify-end gap-md">
                        {cancel && (
                            <Button hierarchy="secondary" size="sm" generic onClick={cancel.onClick}>
                                {cancel.label}
                            </Button>
                        )}
                        {confirm && (
                            <Button hierarchy="primary" size="sm" generic={!(confirm?.destructive ?? reason === "error")} destructive={confirm?.destructive ?? reason === "error"} onClick={confirm.onClick}>
                                {confirm.label}
                            </Button>
                        )}
                    </div>
                )}
                {onDismiss && <NotificationCloseButton onClick={onDismiss} label={dismissLabel} size="md" className={CLOSE_POSITION} />}
            </div>
        )
    },
)
AlertDialogueCard.displayName = "AlertDialogueCard"

export type AlertDialogueProps = {
    /** The element that opens the dialogue. It must forward its ref and spread props (every Drydock control does). */
    trigger?: ReactElement
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** Figma Reason. */
    /** Info on the neutral panel instead of the brand glass, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    reason?: NotificationReason
    /** Replace the reason's icon. */
    icon?: Icon
    title: ReactNode
    /** Figma "caption copy". */
    description?: ReactNode
    /** Secondary (generic outline) button; closes the dialogue. Default "Cancel". */
    cancel?: NotificationAction | false
    /** Primary (generic filled) button; closes the dialogue after `onClick`. */
    confirm?: NotificationAction
    /** Show the ×. Default true (Figma always draws it). */
    dismissible?: boolean
    dismissLabel?: string
    /** Extra classes for the card. */
    className?: string
    /** Scrim weight — `light`, `medium` (default) or `heavy`. See `Scrim`. */
    scrim?: ScrimWeight
}

export function AlertDialogue({
    trigger,
    open,
    defaultOpen,
    onOpenChange,
    reason = "info",
    generic = false,
    icon,
    title,
    description,
    cancel = {label: "Cancel"},
    confirm,
    dismissible = true,
    dismissLabel = "Close",
    scrim = "medium",
    className,
}: AlertDialogueProps) {
    const [container, triggerRef] = useTokenScope()
    const ReasonIcon = icon ?? alertDialogueIcon[reason]
    return (
        <AlertDialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}>
            {trigger ? <AlertDialog.Trigger ref={triggerRef} render={trigger} /> : <TokenScopeMarker markerRef={triggerRef} />}
            <AlertDialog.Portal container={container}>
                <AlertDialog.Backdrop className={dialogScrim(scrim)} />
                <AlertDialog.Popup
                    data-slot="alert-dialogue"
                    className={cn(
                        alertDialogueStyles({reason, generic}),
                        // The info glass over the scrim needs the opaque base (the other reasons are solid surfaces
                        // already, and the generic info panel is opaque).
                        reason === "info" && !generic && overlaySurface,
                        "fixed left-1/2 top-1/2 z-50 w-[598px] max-w-[calc(100vw-2*var(--spacing-xl))] -translate-x-1/2 -translate-y-1/2 outline-none",
                        "transition-[opacity,scale] duration-300 ease-out data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95",
                        className,
                    )}
                >
                    <ReasonIcon size={48} weight="light" className="shrink-0" aria-hidden />
                    <div className="flex w-full flex-col items-center gap-density-sm pt-density-xs pb-density-md text-center">
                        <AlertDialog.Title className="max-w-full header-xl-semibold wrap-anywhere">{title}</AlertDialog.Title>
                        {description != null && <AlertDialog.Description className="body-md">{description}</AlertDialog.Description>}
                    </div>
                    {(cancel || confirm) && (
                        <div className="flex items-center justify-end gap-md">
                            {cancel && (
                                <AlertDialog.Close
                                    onClick={cancel.onClick}
                                    render={
                                        <Button hierarchy="secondary" size="sm" generic>
                                            {cancel.label}
                                        </Button>
                                    }
                                />
                            )}
                            {confirm && (
                                <AlertDialog.Close
                                    onClick={confirm.onClick}
                                    render={
                                        <Button hierarchy="primary" size="sm" generic={!(confirm?.destructive ?? reason === "error")} destructive={confirm?.destructive ?? reason === "error"}>
                                            {confirm.label}
                                        </Button>
                                    }
                                />
                            )}
                        </div>
                    )}
                    {dismissible && (
                        <AlertDialog.Close
                            className={CLOSE_POSITION}
                            render={<IconButton hierarchy="tertiary" size="md" circle generic icon={XIcon} aria-label={dismissLabel} />}
                        />
                    )}
                </AlertDialog.Popup>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    )
}
