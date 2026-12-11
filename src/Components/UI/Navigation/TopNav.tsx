import {Children, type ComponentProps, forwardRef, type ReactElement, type ReactNode} from 'react'
import {cn} from '../../../lib/cn'
import {NavPickProvider, useNavItem} from '../../../lib/navPress'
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
 * `TopNavItem` takes the tab's `label-md` type, `py-density-md` and hover,
 * `text-tertiary` at rest and `text-primary` when active
 * (`aria-current="page"`).
 */
export type TopNavItemProps = Omit<ComponentProps<"a">, "children"> & {
    active?: boolean
    render?: ReactElement
    children: ReactNode
}

export const TopNavItem = forwardRef<HTMLAnchorElement, TopNavItemProps>(({active = false, render, className, children, onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu, ...props}, ref) => {
    // A pick shows at once, and a long hold opens the link (src/lib/navPress.tsx). Held = the chosen ink, no underline.
    const {shown, handlers} = useNavItem<HTMLAnchorElement>(active, {onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu, target: props.target})
    const shared = {
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": shown || undefined,
        className: cn(classicTabStyles({size: "lg", ownUnderline: false, nav: true}), "no-underline", className),
        ...props,
        ...handlers,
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
    rule?: TopNavRule | "gradient" | false
    /** Brand mark at the start. Default: the Drydock wordmark in `primary-action` (`text-primary` when `generic`); `false` removes it. */
    brand?: ReactNode | false
    /** Neutral default wordmark, for internal tools (Tej, 2026-10-31). The rule is already neutral by default (`rule`). */
    generic?: boolean
    /** `TopNavItem`s. */
    children?: ReactNode
    /** Controls at the end (the call to action, avatar, theme toggle). */
    actions?: ReactNode
    /** Accessible name for the `nav` landmark. */
    navLabel?: string
}

export const TopNav = forwardRef<HTMLElement, TopNavProps>(({brand, children, actions, navLabel = "Primary", rule = "neutral-subtle", generic = false, className, ...props}, ref) => {
    const mark = brand === undefined ? <DrydockLogo className={cn("h-[40px] w-auto", generic ? "text-text-primary" : "text-primary-action")} /> : brand
    return (
        <header
            ref={ref}
            className={cn(
                "flex h-[96px] w-full items-center gap-7xl bg-surface-elevation-0 px-9xl text-text-primary backdrop-blur-[6px]",
                // ⚠️ The gradient is NOT a border. A gradient paints into the
                // padding box, so `h-px` plus a border leaves a zero-height
                // padding box and renders nothing at all — the border has to
                // go, which is why this is a pseudo-element with no border
                // rather than another entry in `topNavRules`. Products were
                // switching the rule off and redrawing it themselves (Tej,
                // 2026-09-21).
                //
                // ⚠️ And it's a BORDER on that pseudo-element (border-image),
                // not a 1px background: at 90 % browser zoom a 1px background
                // is 0.9 device px and rounds away, so the rule vanished
                // (Tej, 2026-10-21). Borders never draw thinner than 1 device px.
                rule === "gradient"
                    ? "relative after:absolute after:inset-x-0 after:bottom-0 after:h-0 after:border-b after:border-gradient-brand-x after:opacity-40 after:content-['']"
                    : rule !== false && ["border-b", topNavRules[rule]],
                className,
            )}
            {...props}
        >
            {mark && <div className="flex shrink-0 items-center">{mark}</div>}
            {Children.toArray(children).length > 0 && (
                <nav aria-label={navLabel} className="flex min-w-0 items-center gap-xl self-stretch">
                    <NavPickProvider>{children}</NavPickProvider>
                </nav>
            )}
            {/* ⚠️ `md`, matching the Figma's RightStuff. It was `sm`, so
                products were grouping and re-spacing the actions from the
                inside to get the drawn gap back (Tej, 2026-09-21). Figma is
                the source, so the component moved. */}
            {actions != null && <div className="ml-auto flex shrink-0 items-center gap-md">{actions}</div>}
        </header>
    )
})
TopNav.displayName = "TopNav"
