import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import {ListIcon} from '@phosphor-icons/react'
import {cn} from '../../../lib/cn'
import {NavPickProvider, useNavItem} from '../../../lib/navPress'
import {dialogScrim} from '../Modal/Modal'
import type {ScrimWeight} from '../Scrim/Scrim'
import {TokenScopeMarker, useTokenScope} from '../../../lib/tokenScope'
import {IconButton} from '../IconButton/IconButton'
import {classicTabStyles} from '../Tabs/ClassicTab'

/**
 * NavSideDrawer — mirrors the Figma `Navigation/NavSideDrawer` component
 * (300 × 445, mobile): a sheet that slides in from the left with the brand
 * mark on top (40 × 35 at 12 / 16) and a stack of Classic Tabs (276 × 42)
 * as the section links, on `surface-primary-elevation-1` with the Paper
 * Shadow lg.
 *
 * Built on Base UI Dialog: opened by `trigger` (default: a hamburger
 * IconButton), `role="dialog"` labeled "Navigation", focus trap, Escape /
 * scrim close, focus return. `NavSideDrawerItem`s are anchors with the
 * Classic Tab type and underline (`aria-current="page"` when `active`);
 * picking one closes the drawer.
 */
export type NavSideDrawerItemProps = Omit<ComponentProps<"a">, "children"> & {
    active?: boolean
    render?: ReactElement
    children: ReactNode
}

export const NavSideDrawerItem = forwardRef<HTMLAnchorElement, NavSideDrawerItemProps>(({active = false, render, className, children, onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu, ...props}, ref) => {
    // A pick shows at once, and a long hold opens the link (src/lib/navPress.tsx). Held = the chosen ink, no underline.
    // No `render` passed in: Base UI's Dialog.Close chains the render element's handlers with ours itself.
    const {shown, handlers} = useNavItem<HTMLAnchorElement>(active, {onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu})
    const shared = {
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": shown || undefined,
        // Figma leaves the Classic Tab underline off in this component (Tej 2026-09-07): the active link reads by ink alone.
        className: cn(classicTabStyles({size: "lg", ownUnderline: false, nav: true}), "w-full justify-start no-underline", className),
        ...props,
    }
    return (
        <Dialog.Close ref={ref as never} render={render ?? <a />} {...({...shared, ...handlers} as unknown as ComponentProps<typeof Dialog.Close>)}>
            {children}
        </Dialog.Close>
    )
})
NavSideDrawerItem.displayName = "NavSideDrawerItem"

export type NavSideDrawerProps = {
    /** The element that opens the drawer. Default: a hamburger IconButton. */
    trigger?: ReactElement | false
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** Brand mark at the top (Figma: the Drydock logo at 40 × 35). */
    brand?: ReactNode
    /** `NavSideDrawerItem`s. */
    children?: ReactNode
    /** Content under the links. */
    footer?: ReactNode
    /** Scrim weight — `light`, `medium` (default) or `heavy`. See `Scrim`. */
    scrim?: ScrimWeight
    className?: string
}

export function NavSideDrawer({trigger, open, defaultOpen, onOpenChange, brand, children, footer, scrim = "medium", className}: NavSideDrawerProps) {
    const [container, triggerRef] = useTokenScope()
    const triggerEl = trigger === undefined ? <IconButton hierarchy="tertiary" size="sm" icon={ListIcon} aria-label="Open Navigation" /> : trigger
    return (
        <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}>
            {triggerEl ? <Dialog.Trigger ref={triggerRef} render={triggerEl} /> : <TokenScopeMarker markerRef={triggerRef} />}
            <Dialog.Portal container={container}>
                <Dialog.Backdrop className={dialogScrim(scrim)} />
                <Dialog.Popup
                    data-slot="nav-side-drawer"
                    aria-label="Navigation"
                    className={cn(
                        "fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[calc(100vw-var(--spacing-3xl))] flex-col items-start gap-xs bg-surface-elevation-0 px-md pt-[calc(var(--spacing-density-xl)+env(safe-area-inset-top,0px))] pb-[calc(var(--spacing-density-sm)+env(safe-area-inset-bottom,0px))] text-text-primary paper-shadow-lg outline-none",
                        "transition-[translate] duration-300 ease-out data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
                        className,
                    )}
                >
                    {brand != null && <div className="flex h-[35px] items-center">{brand}</div>}
                    <nav aria-label="Primary" className="flex w-full flex-col">
                        <NavPickProvider>{children}</NavPickProvider>
                    </nav>
                    {footer != null && <div className="mt-auto w-full">{footer}</div>}
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
