import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {TokenScopeMarker, useTokenScope} from '../../../lib/tokenScope'
import {Button} from '../Button/Button'
import {IconButton} from '../IconButton/IconButton'
import {glassSurface} from '../Card/Card'
import type {NotificationAction} from '../Notifications/Notification'

/**
 * Modal — mirrors the Figma `Modal` set (Width: Narrow · Normal · Wide —
 * 400 / 600 / 800) on the Card glass surface: a header row (optional 40px
 * icon disc, title, ×), the body, and a footer with the generic secondary
 * `cancel` and primary `confirm` buttons.
 *
 * Built on Base UI Dialog: `role="dialog"`, modal focus trap, labelled by
 * the title and described by `description`, Escape / × / scrim click close
 * it (pass `disablePointerDismissal` to keep it open), focus returns to the
 * trigger. `ModalCard` is the same panel without the dialog behaviour.
 *
 * ⚠ Figma reconciliation pending: the Figma MCP hit its daily limit before
 * the Modal / Drawer design contexts could be pulled. Widths, the 40px icon
 * disc and the header / body / footer rhythm come from the node tree and
 * the page screenshot; surface tokens follow the Card glass. Verify
 * against `Modal` 4602:34103 / 34116 / 34129 and `Drawer` 4602:34186.
 */
export const modalWidths = {narrow: 400, normal: 600, wide: 800} as const
export type ModalWidth = keyof typeof modalWidths

export const modalStyles = cva(["relative flex w-full flex-col gap-density-md rounded-md p-xl text-left", glassSurface], {
    variants: {
        width: {
            narrow: "max-w-[400px]",
            normal: "max-w-[600px]",
            wide: "max-w-[800px]",
        },
    },
    defaultVariants: {width: "normal"},
})

export type ModalVariantProps = VariantProps<typeof modalStyles>

/** Shared frame pieces — Modal and Drawer are the same card in different places. */
export function DialogHeader({icon: HeaderIcon, title, close}: {icon?: Icon; title: ReactNode; close?: ReactNode}) {
    return (
        <div className="flex items-center gap-sm">
            {HeaderIcon && (
                <span className="flex size-[40px] shrink-0 items-center justify-center rounded-pill bg-surface-transparent-primary-action-10-inverted" aria-hidden>
                    <HeaderIcon size={20} weight="light" />
                </span>
            )}
            <div className="min-w-0 flex-1 header-md-semibold">{title}</div>
            {close}
        </div>
    )
}

export function DialogBody({className, children, ...props}: ComponentProps<"div">) {
    return (
        <div className={cn("flex flex-col gap-density-xs body-lg text-text-secondary", className)} {...props}>
            {children}
        </div>
    )
}

export function DialogFooter({cancel, confirm, closeRender, children}: {cancel?: NotificationAction | false; confirm?: NotificationAction; closeRender?: (button: ReactElement, onClick?: () => void) => ReactNode; children?: ReactNode}) {
    if (children) return <div className="flex items-center justify-end gap-md">{children}</div>
    if (!cancel && !confirm) return null
    const wrap = (button: ReactElement, onClick?: () => void) => (closeRender ? closeRender(button, onClick) : button)
    return (
        <div className="flex items-center justify-end gap-md">
            {cancel &&
                wrap(
                    <Button hierarchy="secondary" size="sm" generic onClick={closeRender ? undefined : cancel.onClick}>
                        {cancel.label}
                    </Button>,
                    cancel.onClick,
                )}
            {confirm &&
                wrap(
                    <Button hierarchy="primary" size="sm" generic onClick={closeRender ? undefined : confirm.onClick}>
                        {confirm.label}
                    </Button>,
                    confirm.onClick,
                )}
        </div>
    )
}

export const dialogCloseButton = (label: string) => <IconButton hierarchy="tertiary" size="sm" circle generic icon={XIcon} aria-label={label} />

export type ModalCardProps = Omit<ComponentProps<"div">, "title"> & {
    width?: ModalWidth
    icon?: Icon
    title: ReactNode
    description?: ReactNode
    cancel?: NotificationAction | false
    confirm?: NotificationAction
    onDismiss?: () => void
    dismissLabel?: string
    /** Custom footer (replaces cancel / confirm). */
    footer?: ReactNode
}

/** The panel on its own — no dialog semantics. */
export const ModalCard = forwardRef<HTMLDivElement, ModalCardProps>(
    ({width = "normal", icon, title, description, cancel, confirm, onDismiss, dismissLabel = "Close", footer, className, children, ...props}, ref) => (
        <div ref={ref} className={cn(modalStyles({width}), className)} {...props}>
            <DialogHeader icon={icon} title={title} close={onDismiss && <IconButton hierarchy="tertiary" size="sm" circle generic icon={XIcon} aria-label={dismissLabel} onClick={onDismiss} />} />
            {(description != null || children) && (
                <DialogBody>
                    {description}
                    {children}
                </DialogBody>
            )}
            <DialogFooter cancel={cancel} confirm={confirm}>
                {footer}
            </DialogFooter>
        </div>
    ),
)
ModalCard.displayName = "ModalCard"

export type ModalProps = {
    /** The element that opens the modal. It must forward its ref and spread props (every Drydock control does). */
    trigger?: ReactElement
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** Figma Width — 400 / 600 / 800. */
    width?: ModalWidth
    /** 40px icon disc before the title. */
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
    /** Keep the modal open when the scrim is clicked. */
    disablePointerDismissal?: boolean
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
    disablePointerDismissal,
    className,
}: ModalProps) {
    const [container, triggerRef] = useTokenScope()
    return (
        <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined} disablePointerDismissal={disablePointerDismissal}>
            {trigger ? <Dialog.Trigger ref={triggerRef} render={trigger} /> : <TokenScopeMarker markerRef={triggerRef} />}
            <Dialog.Portal container={container}>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-surface-scrim-medium transition-opacity duration-300 data-starting-style:opacity-0 data-ending-style:opacity-0" />
                <Dialog.Popup
                    data-slot="modal"
                    className={cn(
                        modalStyles({width}),
                        "fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2*var(--spacing-xl))] -translate-x-1/2 -translate-y-1/2 outline-none",
                        "transition-[opacity,scale] duration-300 ease-out data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95",
                        className,
                    )}
                >
                    <DialogHeader
                        icon={icon}
                        title={<Dialog.Title className="header-md-semibold">{title}</Dialog.Title>}
                        close={dismissible && <Dialog.Close render={dialogCloseButton(dismissLabel)} />}
                    />
                    {(description != null || children) && (
                        <DialogBody>
                            {description != null && <Dialog.Description>{description}</Dialog.Description>}
                            {children}
                        </DialogBody>
                    )}
                    <DialogFooter cancel={cancel} confirm={confirm} closeRender={(button, onClick) => <Dialog.Close onClick={onClick} render={button} />}>
                        {footer}
                    </DialogFooter>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
