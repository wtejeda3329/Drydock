import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {cn} from '../../../lib/cn'
import {renderAs} from '../../../lib/renderAs'
import {classicTabStyles} from '../Tabs/ClassicTab'

/**
 * TopNav — mirrors the Figma `Navigation/TopNav` component (1096 × 96): a
 * `header` strip with the brand mark at the start, the section links in
 * the middle and the actions at the end.
 *
 * The strip shares the Classic Tab Bar's surface (`surface-primary-elevation-1`
 * with a `stroke-neutral-subtle` bottom rule) and its links are Classic Tabs
 * rendered as anchors — `TopNavItem` takes the tab's `label-md` type,
 * underline and hover, with `aria-current="page"` on the active one.
 *
 * ⚠ Figma reconciliation pending: the Figma MCP hit its daily limit before
 * the TopNav design context (4531:24229) could be pulled; the surface and
 * link treatment follow the Classic Tab Bar and the page screenshot.
 */
export type TopNavItemProps = Omit<ComponentProps<"a">, "children"> & {
    active?: boolean
    render?: ReactElement
    children: ReactNode
}

export const TopNavItem = forwardRef<HTMLAnchorElement, TopNavItemProps>(({active = false, render, className, children, ...props}, ref) => {
    const shared = {
        ref,
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": active || undefined,
        className: cn(classicTabStyles({size: "md"}), "no-underline", className),
        ...props,
    }
    return renderAs(render, "a", shared, children)
})
TopNavItem.displayName = "TopNavItem"

export type TopNavProps = Omit<ComponentProps<"header">, "children"> & {
    /** Brand mark at the start (a logo, usually a link home). */
    brand?: ReactNode
    /** `TopNavItem`s. */
    children?: ReactNode
    /** Controls at the end (buttons, avatar, theme toggle). */
    actions?: ReactNode
    /** Accessible name for the `nav` landmark. */
    navLabel?: string
}

export const TopNav = forwardRef<HTMLElement, TopNavProps>(({brand, children, actions, navLabel = "Primary", className, ...props}, ref) => (
    <header
        ref={ref}
        className={cn("flex h-[96px] w-full items-center gap-xl border-b border-stroke-neutral-subtle bg-surface-primary-elevation-1 px-3xl text-text-primary", className)}
        {...props}
    >
        {brand != null && <div className="flex shrink-0 items-center">{brand}</div>}
        {children != null && (
            <nav aria-label={navLabel} className="flex min-w-0 flex-1 items-center gap-xl self-stretch">
                {children}
            </nav>
        )}
        {actions != null && <div className="ml-auto flex shrink-0 items-center gap-sm">{actions}</div>}
    </header>
))
TopNav.displayName = "TopNav"
