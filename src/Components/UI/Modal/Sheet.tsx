import {useCallback, useState} from 'react'
import {Drawer, type DrawerProps} from '../Drawer/Drawer'
import {Modal, type ModalProps} from './Modal'
import {PHONE_QUERY, useMediaQuery} from '../../../lib/useMediaQuery'

/**
 * Sheet — a `Modal` on a wide screen and a bottom `Drawer` on a phone.
 *
 * They are already the same card on the same Base UI Dialog, so this is a
 * pairing rather than a third component: one set of props, one place that
 * decides which shell they land in. Every product with dialogs wants it, and
 * without it each one re-implements the same twenty lines (Tej, 2026-09-22).
 *
 * ⚠️ The breakpoint is read with `useSyncExternalStore`, not an effect —
 * see `useMediaQuery`. Built on an effect this renders as a modal for a
 * frame and then becomes a sheet, which on a phone is a visible flash of
 * the wrong shape, exactly where it matters most.
 *
 * ⚠️ A bottom sheet is always full width, so `width` applies to the modal
 * only. And it arrives with the drawer's swipe-to-dismiss, because a sheet
 * on a phone is expected to do that.
 */
export type SheetProps = Omit<ModalProps, "className"> & {
    /** A grab handle on the phone sheet. */
    handle?: DrawerProps["handle"]
    /** Swipe the phone sheet down to dismiss. On by default. */
    swipeToDismiss?: DrawerProps["swipeToDismiss"]
    /**
     * When to switch shells. Defaults to below Tailwind's `md`, which is
     * where a modal stops fitting comfortably.
     */
    phoneQuery?: string
    /** Extra classes for the panel, whichever shell it lands in. */
    className?: string
    /** Extra classes for the modal only. */
    modalClassName?: string
    /** Extra classes for the phone sheet only. */
    drawerClassName?: string
}

export function Sheet({
    handle,
    swipeToDismiss,
    phoneQuery = PHONE_QUERY,
    width,
    className,
    modalClassName,
    drawerClassName,
    open,
    defaultOpen,
    onOpenChange,
    ...shared
}: SheetProps) {
    const phone = useMediaQuery(phoneQuery)

    // ⚠️ The open state is held HERE, even uncontrolled. Each shell owns its
    // own otherwise, so crossing the breakpoint while open unmounted the
    // modal and mounted a CLOSED drawer — the dialog shut itself the moment
    // somebody resized a window past 768px (measured 2026-09-24). Holding it
    // one level up means the swap keeps it open and the two shells cannot
    // disagree about whether they are showing.
    const [uncontrolled, setUncontrolled] = useState(defaultOpen ?? false)
    const isOpen = open ?? uncontrolled
    const setOpen = useCallback(
        (next: boolean) => {
            if (open === undefined) setUncontrolled(next)
            onOpenChange?.(next)
        },
        [open, onOpenChange],
    )

    return phone ? (
        <Drawer
            side="bottom"
            handle={handle}
            swipeToDismiss={swipeToDismiss}
            open={isOpen}
            onOpenChange={setOpen}
            className={[className, drawerClassName].filter(Boolean).join(" ") || undefined}
            {...shared}
        />
    ) : (
        <Modal
            width={width}
            open={isOpen}
            onOpenChange={setOpen}
            className={[className, modalClassName].filter(Boolean).join(" ") || undefined}
            {...shared}
        />
    )
}
