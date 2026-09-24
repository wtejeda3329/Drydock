import {type ReactElement, type ReactNode, useRef} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {TokenScopeMarker, useTokenScope} from '../../../lib/tokenScope'
import {glassBase, tintedSurface, type SurfaceTint} from '../Card/Card'
import {DialogBody, DialogFooter, DialogHeader, dialogBackdrop, dialogCloseButton} from '../Modal/Modal'
import type {NotificationAction} from '../Notifications/Notification'

/**
 * Drawer — mirrors the Figma `Drawer` set (Size: Phone — 400 wide): the
 * Modal card as a sheet anchored to an edge. `side="bottom"` (default,
 * the phone sheet) slides up and rounds its top corners; `left` / `right`
 * slide in from the side at 400px wide and fill the height.
 *
 * Built on Base UI Dialog like `Modal`: focus trap, labeled / described,
 * Escape / × / scrim close, focus return.
 */
export type DrawerSide = "bottom" | "left" | "right"

/**
 * ⚠️ `mist-shadow-sm`, the lightest of the three. A bottom sheet is
 * ATTACHED to its edge and barely leaves the page — it arrived with the
 * heaviest shadow in the scale (Tej, 2026-09-22). The blur descends with
 * the shadow, so this also sets the panel's backdrop blur at 4px.
 */
export const drawerStyles = cva(["fixed z-50 flex flex-col gap-xs px-xl py-density-md text-left outline-none", glassBase, "mist-shadow-sm", "transition-[translate] duration-300 ease-out"], {
    variants: {
        side: {
            bottom: "inset-x-0 bottom-0 max-h-[calc(100vh-var(--spacing-3xl))] rounded-t-md border-b-0 data-starting-style:translate-y-full data-ending-style:translate-y-full",
            left: "inset-y-0 left-0 w-[400px] max-w-[calc(100vw-var(--spacing-3xl))] rounded-r-md border-l-0 data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
            right: "inset-y-0 right-0 w-[400px] max-w-[calc(100vw-var(--spacing-3xl))] rounded-l-md border-r-0 data-starting-style:translate-x-full data-ending-style:translate-x-full",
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
    /** 32px icon disc before the title. */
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
    /** A 40 × 3 grab handle on a bottom sheet. Off by default — Figma's Drawer has none. */
    handle?: boolean
    disablePointerDismissal?: boolean
    /** Keep the opaque base under the glass. Default true — see `Modal`. */
    overlay?: boolean
    /** `brand` (default) or `neutral`. See `Modal`. */
    tint?: SurfaceTint
    /** Pill-shaped footer buttons. */
    pill?: boolean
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
    handle = false,
    disablePointerDismissal,
    overlay = true,
    tint = "brand",
    pill,
    className,
}: DrawerProps) {
    const [container, triggerRef] = useTokenScope()
    const panelRef = useRef<HTMLDivElement>(null)
    return (
        <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined} disablePointerDismissal={disablePointerDismissal}>
            {trigger ? <Dialog.Trigger ref={triggerRef} render={trigger} /> : <TokenScopeMarker markerRef={triggerRef} />}
            <Dialog.Portal container={container}>
                <Dialog.Backdrop className={dialogBackdrop} />
                <Dialog.Popup
                    ref={panelRef}
                    // The panel, not the × — see the note in `Modal`.
                    initialFocus={panelRef}
                    data-slot="drawer"
                    className={cn(drawerStyles({side}), tintedSurface(tint, overlay), className)}
                >
                    {side === "bottom" && handle && <span aria-hidden className="absolute top-sm left-1/2 h-[3px] w-[40px] -translate-x-1/2 rounded-pill bg-surface-transparent-neutral-50" />}
                    <DialogHeader
                        icon={icon}
                        tint={tint}
                        title={<Dialog.Title className="header-md-semibold">{title}</Dialog.Title>}
                        close={dismissible && <Dialog.Close render={dialogCloseButton(dismissLabel)} />}
                    />
                    {(description != null || children) && (
                        <DialogBody className="min-h-0 flex-1 overflow-y-auto">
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
