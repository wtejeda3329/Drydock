import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import {ListIcon} from '@phosphor-icons/react'
import {cn} from '../../../lib/cn'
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
 * IconButton), `role="dialog"` labelled "Navigation", focus trap, Escape /
 * scrim close, focus return. `NavSideDrawerItem`s are anchors with the
 * Classic Tab type and underline (`aria-current="page"` when `active`);
 * picking one closes the drawer.
 *
 * ⚠ Figma reconciliation pending: the Figma MCP hit its daily limit before
 * the design context (4531:25218) could be pulled; the geometry comes from
 * the node tree (an instance with its children), the surface from the
 * placeholder notes taken when the Storybook tree was built.
 */
export type NavSideDrawerItemProps = Omit<ComponentProps<"a">, "children"> & {
    active?: boolean
    render?: ReactElement
    children: ReactNode
}

export const NavSideDrawerItem = forwardRef<HTMLAnchorElement, NavSideDrawerItemProps>(({active = false, render, className, children, onClick, ...props}, ref) => {
    const shared = {
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": active || undefined,
        // Figma leaves the Classic Tab underline off in this component (Tej 2026-09-07): the active link reads by ink alone.
        className: cn(classicTabStyles({size: "sm", ownUnderline: false}), "w-full justify-start no-underline", className),
        ...props,
    }
    return (
        <Dialog.Close ref={ref as never} render={render ?? <a />} {...({...shared, onClick} as ComponentProps<typeof Dialog.Close>)}>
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
    className?: string
}

export function NavSideDrawer({trigger, open, defaultOpen, onOpenChange, brand, children, footer, className}: NavSideDrawerProps) {
    const [container, triggerRef] = useTokenScope()
    const triggerEl = trigger === undefined ? <IconButton hierarchy="tertiary" size="sm" icon={ListIcon} aria-label="Open navigation" /> : trigger
    return (
        <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}>
            {triggerEl ? <Dialog.Trigger ref={triggerRef} render={triggerEl} /> : <TokenScopeMarker markerRef={triggerRef} />}
            <Dialog.Portal container={container}>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-surface-scrim-medium transition-opacity duration-300 data-starting-style:opacity-0 data-ending-style:opacity-0" />
                <Dialog.Popup
                    data-slot="nav-side-drawer"
                    aria-label="Navigation"
                    className={cn(
                        "fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[calc(100vw-var(--spacing-3xl))] flex-col gap-xs bg-surface-primary-elevation-1 px-sm pt-md pb-sm text-text-primary paper-shadow-lg outline-none",
                        "transition-[opacity,translate] duration-300 ease-out data-starting-style:opacity-0 data-starting-style:-translate-x-[24px] data-ending-style:opacity-0 data-ending-style:-translate-x-[24px]",
                        className,
                    )}
                >
                    {brand != null && <div className="flex h-[35px] items-center">{brand}</div>}
                    <nav aria-label="Primary" className="flex flex-col">
                        {children}
                    </nav>
                    {footer != null && <div className="mt-auto">{footer}</div>}
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
