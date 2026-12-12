import {type ComponentProps, createContext, forwardRef, type ReactElement, type ReactNode, useContext, useState} from 'react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {SidebarSimpleIcon} from '@phosphor-icons/react'
import {cn} from '../../../lib/cn'
import {NavPickProvider, useNavItem} from '../../../lib/navPress'
import {RenderAs} from '../../../lib/renderAs'
import {DrydockLogo} from '../../Brand/DrydockLogo'
import {IconButton} from '../IconButton/IconButton'
import {pillTabIconSize, pillTabStyles} from '../Tabs/PillTab'
import {Tooltip, TooltipProvider} from '../Tooltip/Tooltip'

/**
 * SideNav — mirrors the Figma `Navigation/SideNav` set (Expanded: True ·
 * False — 290 / 96 wide, full height; nodes 4531:24265 / 24230): a
 * collapsible rail on `surface-elevation-0` (`px-sm py-density-md`) whose
 * items are **Large Pill Tabs** stacked `xs` apart — `p-md`, a Light icon at
 * 40, `label-2xl` — with a 32px-tall `primary-accent` divider under them, the Drydock cube
 * mark filling the width above the toggle, and a 72 × 72 sidebar toggle
 * (icon 32) at the very bottom. No brand mark on top — the cube is the
 * brand.
 *
 * Item states are the Pill Tab's: rest = icon and label at
 * `primary-ink-muted` (`primary-ink` at 80 % in light, 50 % in dark, both at full
 * opacity), hover = 10 % primary fill + `primary-contrast`, active =
 * `surface-primary-elevation-4` + `primary-contrast`. The divider under the
 * items is `primary-accent`.
 *
 * Motion (Tej 2026-09-07): **the icons never move.** Every row is `p-md`
 * around a 40 icon, so an icon sits at x = 28 in the rail whether it is 290
 * or 96 wide — collapsed, the row is exactly the 72 × 72 circle around it,
 * and the toggle's 32 icon shares the column. Only the label (a
 * `grid-template-columns` 0fr → 1fr reveal), the gap before it and the rail
 * width animate (300ms). The cube stays left-aligned and takes all the
 * width it can, capped by the height left above the toggle.
 *
 * Collapsed, every item shows its label as a tooltip on the right — Tej's
 * rule for unlabelled controls.
 *
 * Semantics: `nav` + links with `aria-current="page"`; the toggle is a
 * button with `aria-expanded`. `expanded` can be controlled.
 */
const SideNavContext = createContext<{expanded: boolean; generic: boolean}>({expanded: true, generic: false})

export type SideNavItemProps = Omit<ComponentProps<"a">, "children"> & {
    icon: Icon
    active?: boolean
    render?: ReactElement
    children: ReactNode
}

export const SideNavItem = forwardRef<HTMLAnchorElement, SideNavItemProps>(({icon: ItemIcon, active = false, render, className, children, onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu, ...props}, ref) => {
    const {expanded, generic} = useContext(SideNavContext)
    // A pick shows at once, and a long hold opens the item (src/lib/navPress.tsx).
    const {shown, handlers} = useNavItem<HTMLAnchorElement>(active, {onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu}, render)
    const shared = {
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": shown || undefined,
        className: cn(
            // The old Large Pill Tab, which is `2xl` on the control scale (72 tall); the rail is built around it.
            pillTabStyles({size: "2xl", ownBackground: true, generic}),
            // The rail is its own opaque surface, so the current item keeps the solid fill and brand ink a pill tab had
            // until 2026-12-11 (a tab bar's chosen pill went see-through then, to show on high cards; this never sat on one).
            // Held, an item shows that chosen look a moment early, so letting go changes nothing (Tej, 2026-12-11,
            // "Native Tab-Bar Feel": the see-through held fill cross-faded into a different solid one).
            !generic && "data-active:bg-surface-primary-elevation-4 data-active:hover:bg-surface-primary-elevation-4 data-active:text-primary-contrast data-active:hover:text-primary-contrast data-active:data-hover:text-primary-contrast pressed:bg-surface-primary-elevation-4 pressed:text-primary-contrast data-active:pressed:bg-surface-primary-elevation-4 data-active:pressed:text-primary-contrast",
            "flex w-full justify-start overflow-hidden no-underline no-touch-callout",
            className,
        ),
        ...props,
        ...handlers,
    }
    const content = (
        <>
            <ItemIcon
                size={pillTabIconSize["2xl"]}
                weight="light"
                className="shrink-0"
                aria-hidden
            />
            {/* Collapsed: a 0fr column pulled back over the tab's gap (as PillTab
                does), so the row is exactly the 72 circle. `h-0` as well as 0fr —
                a zero-WIDTH label is still one line TALL, and at loose density
                that line out-grows the 40 icon and stretches the circle into an
                oval (Tej, 2026-09-20: 71×74 instead of 72×72). */}
            <span className={cn("grid overflow-hidden transition-[grid-template-columns,opacity,margin] duration-300", expanded ? "ml-0 h-auto grid-cols-[1fr] opacity-100" : "-ml-xs h-0 grid-cols-[0fr] opacity-0")}>
                <span className="min-w-0 overflow-hidden whitespace-nowrap">{children}</span>
            </span>
        </>
    )
    // ⚠️ Always in its Tooltip, which is off while the label shows. Returning the bare link when expanded changed the
    // element type on every fold, so React rebuilt each item's <a>: the label's 300ms reveal never played, and focus on
    // an item fell to the page.
    return (
        <Tooltip content={children} side="right" disabled={expanded}>
            <RenderAs render={render} as="a" ref={ref} {...shared}>{content}</RenderAs>
        </Tooltip>
    )
})
SideNavItem.displayName = "SideNavItem"

export type SideNavProps = Omit<ComponentProps<"nav">, "children"> & {
    /** Figma Expanded (controlled). */
    expanded?: boolean
    defaultExpanded?: boolean
    onExpandedChange?: (expanded: boolean) => void
    /** `SideNavItem`s. */
    children?: ReactNode
    /** Brand art above the toggle. Default: the Drydock cube mark; `false` removes it. It is left-aligned and fills the rail's width, capped by the height left. */
    footer?: ReactNode | false
    /** Hide the collapse toggle. */
    collapsible?: boolean
    /** The rule under the items (Figma "Dicier"). `false` removes it — a rail
        with no footer and no toggle has nothing to divide from. */
    divider?: boolean
    /** Neutral items, rule and mark instead of brand-tinted, for internal tools and text-heavy pages (Tej, 2026-10-31). */
    generic?: boolean
}

export const SideNav = forwardRef<HTMLElement, SideNavProps>(
    ({expanded, defaultExpanded = true, onExpandedChange, children, footer, collapsible = true, divider = true, generic = false, className, ...props}, ref) => {
        const [internal, setInternal] = useState(defaultExpanded)
        const isExpanded = expanded ?? internal
        const toggle = () => {
            if (expanded === undefined) setInternal(!isExpanded)
            onExpandedChange?.(!isExpanded)
        }
        const art = footer === undefined ? <DrydockLogo variant="mark" title="" preserveAspectRatio="xMinYMax meet" className={cn("h-auto max-h-full w-full", generic ? "text-text-tertiary" : "text-primary-action")} /> : footer
        return (
            <SideNavContext.Provider value={{expanded: isExpanded, generic}}>
                <NavPickProvider>
                <TooltipProvider>
                    <nav
                        ref={ref}
                        aria-label="Primary"
                        data-expanded={isExpanded || undefined}
                        className={cn(
                            "flex h-full flex-col items-center gap-density-xs overflow-hidden bg-surface-elevation-0 px-sm py-density-md text-text-primary transition-[width] duration-300",
                            isExpanded ? "w-[290px]" : "w-[96px]",
                            className,
                        )}
                        {...props}
                    >
                        <div className="flex min-h-0 w-full flex-1 flex-col items-start gap-xs">
                            {children}
                            {/* Figma "Dicier" (4531:23224): a 1px primary-accent rule centered in a 32px box */}
                            {divider && (
                                <div role="separator" aria-orientation="horizontal" className="flex h-[32px] w-full shrink-0 items-center">
                                    <span className={cn("block w-full border-t", generic ? "border-stroke-neutral-subtle" : "border-primary-accent")} />
                                </div>
                            )}
                            {art && (
                                <div className={cn("flex min-h-0 w-full flex-1 flex-col items-start justify-end overflow-hidden py-density-xl transition-[padding] duration-300", isExpanded ? "px-lg" : "px-0")}>
                                    {art}
                                </div>
                            )}
                            {collapsible && (
                                <IconButton
                                    hierarchy="tertiary"
                                    size="xl"
                                    circle
                                    // The toggle follows the rail: in a generic SideNav a brand-tinted
                                    // button was the one coloured thing left (Tej, 2026-12-09).
                                    generic={generic}
                                    icon={SidebarSimpleIcon}
                                    aria-label={isExpanded ? "Collapse Navigation" : "Expand Navigation"}
                                    aria-expanded={isExpanded}
                                    tooltipSide="right"
                                    onClick={toggle}
                                    className={cn("size-[72px] shrink-0 px-0! py-0!", !art && "mt-auto")}
                                />
                            )}
                        </div>
                    </nav>
                </TooltipProvider>
                </NavPickProvider>
            </SideNavContext.Provider>
        )
    },
)
SideNav.displayName = "SideNav"
