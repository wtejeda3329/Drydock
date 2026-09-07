import {type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {cn} from '../../../lib/cn'
import {RenderAs} from '../../../lib/renderAs'
import {DrydockLogo} from '../../Brand/DrydockLogo'
import {classicTabStyles} from '../Tabs/ClassicTab'

/**
 * TopNav — mirrors the Figma `Navigation/TopNav` component (1096 × 96): a
 * `header` strip on `surface-elevation-0` with the Drydock wordmark in
 * `primary-action` at the start, the section links in the middle and a
 * call-to-action at the end.
 *
 * Links are Classic Tabs rendered as anchors without the underline —
 * `TopNavItem` takes the tab's `label-md` type and hover, `text-tertiary`
 * at rest and `text-primary` when active (`aria-current="page"`).
 *
 * ⚠ Figma reconciliation pending: the design context (4531:24229) could
 * not be pulled (Figma MCP daily limit, REST token rejected); structure and
 * colours follow Tej's screenshot of the Figma component.
 */
export type TopNavItemProps = Omit<ComponentProps<"a">, "children"> & {
    active?: boolean
    render?: ReactElement
    children: ReactNode
}

export const TopNavItem = forwardRef<HTMLAnchorElement, TopNavItemProps>(({active = false, render, className, children, ...props}, ref) => {
    const shared = {
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": active || undefined,
        className: cn(classicTabStyles({size: "md", ownUnderline: false}), "no-underline", className),
        ...props,
    }
    return <RenderAs render={render} as="a" ref={ref} {...shared}>{children}</RenderAs>
})
TopNavItem.displayName = "TopNavItem"

export type TopNavProps = Omit<ComponentProps<"header">, "children"> & {
    /** Brand mark at the start. Default: the Drydock wordmark in `primary-action`; `false` removes it. */
    brand?: ReactNode | false
    /** `TopNavItem`s. */
    children?: ReactNode
    /** Controls at the end (the call to action, avatar, theme toggle). */
    actions?: ReactNode
    /** Accessible name for the `nav` landmark. */
    navLabel?: string
}

export const TopNav = forwardRef<HTMLElement, TopNavProps>(({brand, children, actions, navLabel = "Primary", className, ...props}, ref) => {
    const mark = brand === undefined ? <DrydockLogo className="h-[40px] w-auto text-primary-action" /> : brand
    return (
        <header
            ref={ref}
            className={cn("flex h-[96px] w-full items-center gap-3xl border-b border-stroke-neutral-subtle bg-surface-elevation-0 px-3xl text-text-primary", className)}
            {...props}
        >
            {mark && <div className="flex shrink-0 items-center">{mark}</div>}
            {children != null && (
                <nav aria-label={navLabel} className="flex min-w-0 flex-1 items-center gap-xl self-stretch">
                    {children}
                </nav>
            )}
            {actions != null && <div className="ml-auto flex shrink-0 items-center gap-sm">{actions}</div>}
        </header>
    )
})
TopNav.displayName = "TopNav"
