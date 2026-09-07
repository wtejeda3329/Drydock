import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {cn} from '../../../lib/cn'
import {renderAs} from '../../../lib/renderAs'

/**
 * BottomNav — mirrors the Figma `Navigation/BottomNav` (393 × 86) and
 * `Navigation/BottomNavItem` (31 × 44, Active: True · False) components:
 * the mobile tab bar with the iOS home indicator under it.
 *
 * The bar is `surface-primary-elevation-1` with a `stroke-neutral-subtle`
 * top rule; the row is 52 tall with `3xl` side padding and the items
 * spread across it (Figma: four items at 32 / 131 / 231 / 330). An item is a
 * column of the icon at 24 and a `body-md` label with `3xs` between them:
 * `text-tertiary` at rest, `primary-action` (icon Fill) when active. The
 * home indicator is the 134 × 5 pill in a 34px strip.
 *
 * Semantics: `nav` + links with `aria-current="page"`.
 *
 * ⚠ Figma reconciliation pending: the Figma MCP hit its daily limit before
 * the design contexts (719:6985 / 7537 / 7542) could be pulled; the
 * geometry comes from the node tree (instances with their children), the
 * colours from the page screenshot.
 */
export type BottomNavItemProps = Omit<ComponentProps<"a">, "children"> & {
    icon: Icon
    active?: boolean
    render?: ReactElement
    children: ReactNode
}

export const BottomNavItem = forwardRef<HTMLAnchorElement, BottomNavItemProps>(({icon: ItemIcon, active = false, render, className, children, ...props}, ref) => {
    const shared = {
        ref,
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": active || undefined,
        className: cn(
            "group flex flex-col items-center gap-3xs body-md text-text-tertiary no-underline cursor-pointer select-none outline-none transition-colors duration-300",
            "hover:text-text-primary",
            "data-active:text-primary-action",
            "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-action focus-visible:rounded-xs",
            className,
        ),
        ...props,
    }
    const content = (
        <>
            <ItemIcon size={24} weight="light" className="shrink-0 group-data-active:hidden" aria-hidden />
            <ItemIcon size={24} weight="fill" className="hidden shrink-0 group-data-active:block" aria-hidden />
            <span className="whitespace-nowrap">{children}</span>
        </>
    )
    return renderAs(render, "a", shared, content)
})
BottomNavItem.displayName = "BottomNavItem"

export type BottomNavProps = Omit<ComponentProps<"nav">, "children"> & {
    /** `BottomNavItem`s. */
    children?: ReactNode
    /** Draw the iOS home indicator strip. Default true (Figma). */
    homeIndicator?: boolean
}

export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(({children, homeIndicator = true, className, ...props}, ref) => (
    <nav
        ref={ref}
        aria-label="Primary"
        className={cn("flex w-full flex-col border-t border-stroke-neutral-subtle bg-surface-primary-elevation-1 text-text-primary", className)}
        {...props}
    >
        <div className="flex h-[52px] items-start justify-between px-3xl pt-xs">{children}</div>
        {homeIndicator && (
            <div className="flex h-[34px] items-center justify-center" aria-hidden>
                <span className="h-[5px] w-[134px] rounded-pill bg-text-primary" />
            </div>
        )}
    </nav>
))
BottomNav.displayName = "BottomNav"
