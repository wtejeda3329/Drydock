import {Children, type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {cn} from '../../../lib/cn'
import {RenderAs} from '../../../lib/renderAs'
import {DrydockLogo} from '../../Brand/DrydockLogo'
import {classicTabStyles} from '../Tabs/ClassicTab'

/**
 * TopNav — mirrors the Figma `Navigation/TopNav` component (1096 × 96,
 * node 4531:24229): a `header` strip on `surface-elevation-0` behind a 6px
 * backdrop blur, `9xl` side padding, a bottom rule (`rule`, default
 * `stroke-neutral-subtle` — Figma's `secondary-accent` looked wrong to Tej,
 * and products pick their own); the
 * Drydock wordmark (170 × 40, `primary-action`) then `7xl` to the section
 * links (`xl` apart), and the call to action at the far end (Figma: a
 * secondary Small Button).
 *
 * Links are Small Classic Tabs rendered as anchors without the underline —
 * `TopNavItem` takes the tab's `label-sm` type, `py-density-md` and hover,
 * `text-tertiary` at rest and `text-primary` when active
 * (`aria-current="page"`).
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
        className: cn(classicTabStyles({size: "sm", ownUnderline: false}), "no-underline", className),
        ...props,
    }
    return <RenderAs render={render} as="a" ref={ref} {...shared}>{children}</RenderAs>
})
TopNavItem.displayName = "TopNavItem"

/** Bottom rule tokens a product can pick from; `false` removes the rule. */
export const topNavRules = {
    "neutral-subtle": "border-stroke-neutral-subtle",
    subtle: "border-stroke-subtle",
    "neutral-primary": "border-stroke-neutral-primary",
    primary: "border-stroke-primary",
    "secondary-accent": "border-secondary-accent",
} as const
export type TopNavRule = keyof typeof topNavRules

export type TopNavProps = Omit<ComponentProps<"header">, "children"> & {
    /**
     * The bottom rule's stroke token. Figma draws `secondary-accent`; Tej's
     * call (2026-09-07) is `neutral-subtle` by default, with the token
     * changeable per product. `false` drops the rule.
     */
    rule?: TopNavRule | false
    /** Brand mark at the start. Default: the Drydock wordmark in `primary-action`; `false` removes it. */
    brand?: ReactNode | false
    /** `TopNavItem`s. */
    children?: ReactNode
    /** Controls at the end (the call to action, avatar, theme toggle). */
    actions?: ReactNode
    /** Accessible name for the `nav` landmark. */
    navLabel?: string
}

export const TopNav = forwardRef<HTMLElement, TopNavProps>(({brand, children, actions, navLabel = "Primary", rule = "neutral-subtle", className, ...props}, ref) => {
    const mark = brand === undefined ? <DrydockLogo className="h-[40px] w-auto text-primary-action" /> : brand
    return (
        <header
            ref={ref}
            className={cn(
                "flex h-[96px] w-full items-center gap-7xl bg-surface-elevation-0 px-9xl text-text-primary backdrop-blur-[6px]",
                rule !== false && ["border-b", topNavRules[rule]],
                className,
            )}
            {...props}
        >
            {mark && <div className="flex shrink-0 items-center">{mark}</div>}
            {Children.toArray(children).length > 0 && (
                <nav aria-label={navLabel} className="flex min-w-0 items-center gap-xl self-stretch">
                    {children}
                </nav>
            )}
            {actions != null && <div className="ml-auto flex shrink-0 items-center gap-sm">{actions}</div>}
        </header>
    )
})
TopNav.displayName = "TopNav"
