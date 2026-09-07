import {type ComponentProps, createContext, forwardRef, type ReactElement, type ReactNode, useContext, useState} from 'react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {SidebarSimpleIcon} from '@phosphor-icons/react'
import {cn} from '../../../lib/cn'
import {RenderAs} from '../../../lib/renderAs'
import {DrydockLogo} from '../../Brand/DrydockLogo'
import {IconButton} from '../IconButton/IconButton'
import {Tooltip, TooltipProvider} from '../Tooltip/Tooltip'

/**
 * SideNav — mirrors the Figma `Navigation/SideNav` set (Expanded: True ·
 * False — 290 / 96 wide, full height): a collapsible rail on
 * `surface-elevation-0` with icon + label items, a rule under them, the
 * Drydock cube mark near the bottom and a sidebar toggle at the very
 * bottom. No brand mark on top — the cube is the brand.
 *
 * Geometry (Tej 2026-09-07): **the icons never move.** Every row is a
 * 72-tall pill with `xl` (24) side padding, so a Light icon at 24 sits at
 * x = 36 in the rail whether the rail is 290 or 96 wide — collapsed, the
 * row is exactly the 72 × 72 circle around it. The toggle is a Medium
 * IconButton (48, icon 24) inset `sm`, so its icon shares that column.
 * Only the label (a `grid-template-columns` 0fr → 1fr reveal), the gap
 * before it and the rail width animate (300ms) — that is what keeps the
 * collapse reading as one surface folding rather than things shifting.
 * The brand art stays left-aligned and takes all the width it can, capped
 * by the height left above the toggle.
 *
 * Rows: rest `text-tertiary`, hover the 10 % primary fill, active
 * `surface-primary-elevation-3` in `primary-contrast`, `label-md`. Collapsed,
 * every item shows its label as a tooltip on the right — Tej's rule for
 * unlabelled controls.
 *
 * Semantics: `nav` + links with `aria-current="page"`; the toggle is a
 * button with `aria-expanded`. `expanded` can be controlled.
 *
 * ⚠ Figma reconciliation pending: the design contexts (4531:24230 /
 * 24265) could not be pulled (Figma MCP daily limit, REST token rejected);
 * widths come from the node tree, the structure and colours from Tej's
 * screenshot of the Figma component.
 */
const SideNavContext = createContext<{expanded: boolean}>({expanded: true})

export type SideNavItemProps = Omit<ComponentProps<"a">, "children"> & {
    icon: Icon
    active?: boolean
    render?: ReactElement
    children: ReactNode
}

export const SideNavItem = forwardRef<HTMLAnchorElement, SideNavItemProps>(({icon: ItemIcon, active = false, render, className, children, ...props}, ref) => {
    const {expanded} = useContext(SideNavContext)
    const shared = {
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": active || undefined,
        className: cn(
            "group flex h-[72px] w-full items-center overflow-hidden rounded-pill px-xl label-md text-text-tertiary no-underline cursor-pointer select-none outline-none transition-[background-color,color,gap] duration-300",
            expanded ? "gap-sm" : "gap-0",
            "hover:bg-surface-transparent-primary-action-10 hover:text-text-primary",
            "data-active:bg-surface-primary-elevation-3 data-active:text-primary-contrast",
            "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action",
            className,
        ),
        ...props,
    }
    const content = (
        <>
            <ItemIcon size={24} weight="light" className="shrink-0" aria-hidden />
            <span className={cn("grid overflow-hidden transition-[grid-template-columns,opacity] duration-300", expanded ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0")}>
                <span className="min-w-0 overflow-hidden whitespace-nowrap">{children}</span>
            </span>
        </>
    )
    const element = <RenderAs render={render} as="a" ref={ref} {...shared}>{content}</RenderAs>
    if (expanded) return element
    return (
        <Tooltip content={children} side="right">
            {element}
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
}

export const SideNav = forwardRef<HTMLElement, SideNavProps>(
    ({expanded, defaultExpanded = true, onExpandedChange, children, footer, collapsible = true, className, ...props}, ref) => {
        const [internal, setInternal] = useState(defaultExpanded)
        const isExpanded = expanded ?? internal
        const toggle = () => {
            if (expanded === undefined) setInternal(!isExpanded)
            onExpandedChange?.(!isExpanded)
        }
        const art = footer === undefined ? <DrydockLogo variant="mark" title="" preserveAspectRatio="xMinYMax meet" className="h-auto max-h-full w-full text-primary-action" /> : footer
        return (
            <SideNavContext.Provider value={{expanded: isExpanded}}>
                <TooltipProvider>
                    <nav
                        ref={ref}
                        aria-label="Primary"
                        data-expanded={isExpanded || undefined}
                        className={cn(
                            "flex h-full flex-col gap-lg overflow-hidden bg-surface-elevation-0 px-sm py-lg text-text-primary transition-[width] duration-300",
                            isExpanded ? "w-[290px]" : "w-[96px]",
                            className,
                        )}
                        {...props}
                    >
                        <div className="flex shrink-0 flex-col gap-xs">{children}</div>
                        <hr className="mx-md shrink-0 border-0 border-t border-stroke-neutral-subtle" />
                        {art && <div className="mt-auto flex min-h-0 shrink items-end justify-start overflow-hidden pb-lg">{art}</div>}
                        {collapsible && (
                            <div className={cn("flex shrink-0 pl-sm", !art && "mt-auto")}>
                                <IconButton
                                    hierarchy="tertiary"
                                    size="md"
                                    circle
                                    icon={SidebarSimpleIcon}
                                    aria-label={isExpanded ? "Collapse navigation" : "Expand navigation"}
                                    aria-expanded={isExpanded}
                                    tooltipSide="right"
                                    onClick={toggle}
                                />
                            </div>
                        )}
                    </nav>
                </TooltipProvider>
            </SideNavContext.Provider>
        )
    },
)
SideNav.displayName = "SideNav"
