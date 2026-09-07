import {type ReactElement, type ReactNode} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {TokenScopeMarker, useTokenScope} from '../../../lib/tokenScope'
import {glassSurface} from '../Card/Card'
import {DialogBody, DialogFooter, DialogHeader, dialogCloseButton} from '../Modal/Modal'
import type {NotificationAction} from '../Notifications/Notification'

/**
 * Drawer — mirrors the Figma `Drawer` set (Size: Phone — 400 wide): the
 * Modal card as a sheet anchored to an edge. `side="bottom"` (default,
 * the phone sheet) slides up and rounds its top corners; `left` / `right`
 * slide in from the side at 400px wide and fill the height.
 *
 * Built on Base UI Dialog like `Modal`: focus trap, labelled / described,
 * Escape / × / scrim close, focus return.
 *
 * ⚠ Figma reconciliation pending — see `Modal`. Verify against `Drawer`
 * 4602:34186.
 */
export type DrawerSide = "bottom" | "left" | "right"

export const drawerStyles = cva(["fixed z-50 flex flex-col gap-density-md p-xl text-left outline-none", glassSurface, "transition-[opacity,translate] duration-300 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0"], {
    variants: {
        side: {
            bottom: "inset-x-0 bottom-0 max-h-[calc(100vh-var(--spacing-3xl))] rounded-t-md border-b-0 data-starting-style:translate-y-[24px] data-ending-style:translate-y-[24px]",
            left: "inset-y-0 left-0 w-[400px] max-w-[calc(100vw-var(--spacing-3xl))] rounded-r-md border-l-0 data-starting-style:-translate-x-[24px] data-ending-style:-translate-x-[24px]",
            right: "inset-y-0 right-0 w-[400px] max-w-[calc(100vw-var(--spacing-3xl))] rounded-l-md border-r-0 data-starting-style:translate-x-[24px] data-ending-style:translate-x-[24px]",
        },
    },
    defaultVariants: {side: "bottom"},
})

export type DrawerVariantProps = VariantProps<typeof drawerStyles>

export type DrawerProps = {
    /** The element that opens the drawer. It must forward its ref and spread props (every Drydock control does). */
    trigger?: ReactElement
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    side?: DrawerSide
    /** 40px icon disc before the title. */
    icon?: Icon
    title: ReactNode
    description?: ReactNode
    children?: ReactNode
    cancel?: NotificationAction | false
    confirm?: NotificationAction
    footer?: ReactNode
    /** Show the ×. Default true. */
    dismissible?: boolean
    dismissLabel?: string
    /** The 40 × 3 grab handle on a bottom sheet. Default true. */
    handle?: boolean
    disablePointerDismissal?: boolean
    className?: string
}

export function Drawer({
    trigger,
    open,
    defaultOpen,
    onOpenChange,
    side = "bottom",
    icon,
    title,
    description,
    children,
    cancel,
    confirm,
    footer,
    dismissible = true,
    dismissLabel = "Close",
    handle = true,
    disablePointerDismissal,
    className,
}: DrawerProps) {
    const [container, triggerRef] = useTokenScope()
    return (
        <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined} disablePointerDismissal={disablePointerDismissal}>
            {trigger ? <Dialog.Trigger ref={triggerRef} render={trigger} /> : <TokenScopeMarker markerRef={triggerRef} />}
            <Dialog.Portal container={container}>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-surface-scrim-medium transition-opacity duration-300 data-starting-style:opacity-0 data-ending-style:opacity-0" />
                <Dialog.Popup data-slot="drawer" className={cn(drawerStyles({side}), className)}>
                    {side === "bottom" && handle && <span aria-hidden className="absolute top-sm left-1/2 h-[3px] w-[40px] -translate-x-1/2 rounded-pill bg-surface-transparent-neutral-50" />}
                    <DialogHeader
                        icon={icon}
                        title={<Dialog.Title className="header-md-semibold">{title}</Dialog.Title>}
                        close={dismissible && <Dialog.Close render={dialogCloseButton(dismissLabel)} />}
                    />
                    {(description != null || children) && (
                        <DialogBody className="min-h-0 flex-1 overflow-y-auto">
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
