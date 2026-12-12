import {type ReactElement, type ReactNode, useCallback, useState} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {TokenScopeMarker, useTokenScope} from '../../../lib/tokenScope'
import {glassFill, tintedSurface, type SurfaceTint} from '../Card/Card'
import {DialogBody, DialogFooter, DialogHeader, dialogBackButton, dialogCloseButton, dialogScrim, type DialogStepProps, useStepFocus} from '../Modal/Modal'
import type {ScrimWeight} from '../Scrim/Scrim'
import {useSwipeToDismiss} from './useSwipeToDismiss'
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
 * ⚠️ No shadow and no inner glow. A sheet or a side panel is ATTACHED to
 * its edge, and the Mist Shadow's inner glow, and the glass's own 20px one
 * (`glassGlow`), lit the edges it meets the screen on too (Tej, 2026-12-11:
 * "sheets and side panels should NEVER have the mist shadow - it looks weird
 * since it shows up on the edge borders too... They can stay in the modals
 * though"). It had been `mist-shadow-sm` since 2026-09-22. So it is the glass
 * fill alone (`glassFill`); the shadow utility carried the 4px backdrop blur,
 * so the blur is its own class now.
 */
export const drawerStyles = cva(["fixed z-50 flex flex-col gap-xs px-xl py-density-md text-left outline-none", glassFill, "backdrop-blur-[4px]", "transition-[translate] duration-300 ease-out"], {
    variants: {
        side: {
            // No border on any side that meets the screen: only the open edge is drawn (Tej, 2026-12-11, above).
            // Never under a phone's status bar, and its buttons clear the home indicator (env(safe-area-inset-*) is 0
            // where there is none, and in any app that isn't edge to edge). Never taller than the screen actually
            // showing: `svh`, as Modal's, so Safari's toolbars can't push the header and × off the top (2026-12-11).
            bottom: "inset-x-0 bottom-0 pb-[calc(var(--spacing-density-md)+env(safe-area-inset-bottom,0px))] max-h-[calc(100svh-var(--spacing-3xl)-env(safe-area-inset-top,0px))] rounded-t-md border-x-0 border-b-0 data-starting-style:translate-y-full data-ending-style:translate-y-full",
            left: "inset-y-0 left-0 pt-[calc(var(--spacing-density-md)+env(safe-area-inset-top,0px))] pb-[calc(var(--spacing-density-md)+env(safe-area-inset-bottom,0px))] w-[400px] max-w-[calc(100vw-var(--spacing-3xl))] rounded-r-md border-y-0 border-l-0 data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
            right: "inset-y-0 right-0 pt-[calc(var(--spacing-density-md)+env(safe-area-inset-top,0px))] pb-[calc(var(--spacing-density-md)+env(safe-area-inset-bottom,0px))] w-[400px] max-w-[calc(100vw-var(--spacing-3xl))] rounded-l-md border-y-0 border-r-0 data-starting-style:translate-x-full data-ending-style:translate-x-full",
        },
    },
    defaultVariants: {side: "bottom"},
})

export type DrawerVariantProps = VariantProps<typeof drawerStyles>

export type DrawerProps = DialogStepProps & {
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
    /** Icon buttons left of the ×. See `Modal`. */
    actions?: ReactNode
    /**
     * A 40 × 3 grab handle on a bottom sheet. Off by default — Figma's
     * Drawer has none.
     *
     * ⚠️ It now comes with the GESTURE it was always promising. It used to
     * draw the affordance and honour nothing, which is worse than having no
     * handle at all (Tej, 2026-09-22).
     */
    handle?: boolean
    /**
     * Swipe a bottom sheet down to dismiss. On by default for `side="bottom"`,
     * because a sheet on a phone is expected to do this whether or not it
     * draws a handle. Ignored on a side drawer.
     */
    swipeToDismiss?: boolean
    disablePointerDismissal?: boolean
    /** Scrim weight — `light`, `medium` (default) or `heavy`. See `Scrim`. */
    scrim?: ScrimWeight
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
    actions,
    handle = false,
    disablePointerDismissal,
    scrim = "medium",
    swipeToDismiss = true,
    overlay = true,
    tint = "brand",
    pill,
    onBack,
    backLabel = "Back",
    step,
    className,
}: DrawerProps) {
    const [container, triggerRef] = useTokenScope()

    // ⚠️ The open state is held HERE even when the caller does not control
    // it. Base UI owns it otherwise, and then nothing inside the component
    // can close the sheet — a swipe would follow the finger, pass the
    // threshold, and simply spring back, because `onOpenChange?.()` on an
    // uncontrolled drawer calls nobody. The external API is unchanged:
    // `open` still wins when it is given, and `onOpenChange` still fires.
    const [uncontrolled, setUncontrolled] = useState(defaultOpen ?? false)
    const isOpen = open ?? uncontrolled
    const setOpen = useCallback(
        (next: boolean) => {
            if (open === undefined) setUncontrolled(next)
            onOpenChange?.(next)
        },
        [open, onOpenChange],
    )
    const {panelRef, handlers} = useSwipeToDismiss(swipeToDismiss && side === "bottom", () => setOpen(false))
    useStepFocus(step, panelRef)
    return (
        <Dialog.Root open={isOpen} onOpenChange={setOpen} disablePointerDismissal={disablePointerDismissal}>
            {trigger ? <Dialog.Trigger ref={triggerRef} render={trigger} /> : <TokenScopeMarker markerRef={triggerRef} />}
            <Dialog.Portal container={container}>
                <Dialog.Backdrop className={dialogScrim(scrim)} />
                <Dialog.Popup
                    ref={panelRef}
                    // The panel, not the × — see the note in `Modal`.
                    initialFocus={panelRef}
                    data-slot="drawer"
                    className={cn(drawerStyles({side}), tintedSurface(tint, overlay), className)}
                    {...handlers}
                >
                    {side === "bottom" && handle && (
                        <span
                            aria-hidden
                            data-drawer-handle
                            // ⚠️ A generous invisible target around a 3px bar,
                            // and `touch-action: none` so the browser hands us
                            // the gesture instead of trying to scroll with it.
                            className="absolute inset-x-0 top-0 z-10 flex h-[24px] cursor-grab touch-none items-center justify-center active:cursor-grabbing"
                        >
                            <span className="h-[3px] w-[40px] rounded-pill bg-surface-transparent-neutral-50" />
                        </span>
                    )}
                    <DialogHeader
                        icon={icon}
                        tint={tint}
                        title={<Dialog.Title className="header-xl-semibold">{title}</Dialog.Title>}
                        back={onBack && dialogBackButton(backLabel, onBack)}
                        actions={actions}
                        close={dismissible && <Dialog.Close render={dialogCloseButton(dismissLabel)} />}
                    />
                    {/* ⚠️ `data-drawer-scroll` is what lets the gesture tell
                        "drag the sheet" from "scroll the body": a drag
                        starting in here only takes when this is at the top. */}
                    {(description != null || children) && (
                        <DialogBody data-drawer-scroll className="min-h-0 flex-1 overflow-y-auto">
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
