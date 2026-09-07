import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {cn} from '../../../lib/cn'
import {RenderAs} from '../../../lib/renderAs'

/**
 * BottomNav — mirrors the Figma `Navigation/BottomNav` (393 × 52 tab row)
 * and `Navigation/BottomNavItem` (31 × 44, Active: True · False)
 * components: the mobile tab bar. Figma draws an iOS home-indicator strip
 * under it as a design placeholder; the component leaves that to the OS
 * (Tej 2026-09-07) and pads for the safe area instead — `env()` on a device,
 * `--dd-safe-area-inset-bottom` for previews that have none.
 *
 * The bar is `surface-primary-elevation-1` with a `stroke-neutral-subtle`
 * top rule; the bar is 52 tall (rule included) with `3xl` side padding and the items
 * spread across it (Figma: four items at 32 / 131 / 231 / 330). An item is a
 * column of the icon at 24 and a `body-md` label with `3xs` between them:
 * `text-tertiary` at rest, `primary-action` (icon Fill) when active.
 *
 * Semantics: `nav` + links with `aria-current="page"`.
 *
 * ⚠ Figma reconciliation pending: the design contexts (719:6985 / 7537 /
 * 7542) could not be pulled (Figma MCP daily limit, REST token rejected);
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
    return <RenderAs render={render} as="a" ref={ref} {...shared}>{content}</RenderAs>
})
BottomNavItem.displayName = "BottomNavItem"

export type BottomNavProps = Omit<ComponentProps<"nav">, "children"> & {
    /** `BottomNavItem`s. */
    children?: ReactNode
    /**
     * Pad the bottom for the device safe area: `env(safe-area-inset-bottom)`, or the
     * `--dd-safe-area-inset-bottom` custom property when that is larger — a preview
     * that has no real inset (Storybook on a desktop) sets the property to simulate
     * one. Needs `viewport-fit=cover` in the page's viewport meta on iOS. Default true.
     */
    safeArea?: boolean
}

export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(({children, safeArea = true, className, ...props}, ref) => (
    <nav
        ref={ref}
        aria-label="Primary"
        className={cn("flex w-full flex-col border-t border-stroke-neutral-subtle bg-surface-primary-elevation-1 text-text-primary", safeArea && "pb-[max(env(safe-area-inset-bottom),var(--dd-safe-area-inset-bottom,0px))]", className)}
        {...props}
    >
        <div className="flex h-[51px] items-start justify-between px-3xl pt-xs">{children}</div>
    </nav>
))
BottomNav.displayName = "BottomNav"
