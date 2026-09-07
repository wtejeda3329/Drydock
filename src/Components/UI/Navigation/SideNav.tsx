import {type ComponentProps, createContext, forwardRef, type ReactElement, type ReactNode, useContext, useState} from 'react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {CaretLeftIcon, CaretRightIcon} from '@phosphor-icons/react'
import {cn} from '../../../lib/cn'
import {renderAs} from '../../../lib/renderAs'
import {IconButton} from '../IconButton/IconButton'
import {Tooltip, TooltipProvider} from '../Tooltip/Tooltip'

/**
 * SideNav — mirrors the Figma `Navigation/SideNav` set (Expanded: True ·
 * False — 290 / 96 wide, full height): a collapsible rail with the brand
 * mark at the top, icon + label items, and a collapse toggle at the bottom.
 *
 * Items are pill rows (`px-md py-density-sm gap-sm`, Light icon at 24,
 * `label-md`): rest `text-tertiary`, hover the 10 % primary fill, active
 * the inverted 10 % fill in `primary-contrast`. Collapsed, the labels fold
 * away (the Tool Tab Bar's `grid-template-columns` reveal) and every item
 * shows its label as a tooltip on the right — Tej's rule for unlabelled
 * controls. The width animates over 300ms.
 *
 * Semantics: `nav` + links with `aria-current="page"`; the toggle is a
 * button with `aria-expanded`. `expanded` can be controlled.
 *
 * ⚠ Figma reconciliation pending: the Figma MCP hit its daily limit before
 * the SideNav design contexts (4531:24230 / 24265) could be pulled; widths
 * come from the node tree, item styling from the page screenshot.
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
        ref,
        "aria-current": active ? ("page" as const) : undefined,
        "data-active": active || undefined,
        className: cn(
            "group flex w-full items-center gap-sm rounded-pill px-md py-density-sm label-md text-text-tertiary no-underline cursor-pointer select-none outline-none transition-colors duration-300",
            "hover:bg-surface-transparent-primary-action-10 hover:text-text-primary",
            "data-active:bg-surface-transparent-primary-action-10-inverted data-active:text-primary-contrast",
            "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action",
            className,
        ),
        ...props,
    }
    const content = (
        <>
            <ItemIcon size={24} weight="light" className="min-h-[1lh] shrink-0" aria-hidden />
            <span className={cn("grid overflow-hidden transition-[grid-template-columns,opacity] duration-300", expanded ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0")}>
                <span className="min-w-0 overflow-hidden whitespace-nowrap">{children}</span>
            </span>
        </>
    )
    const element = renderAs(render, "a", shared, content)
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
    /** Brand mark at the top. */
    brand?: ReactNode
    /** `SideNavItem`s. */
    children?: ReactNode
    /** Content above the toggle (brand art, account). */
    footer?: ReactNode
    /** Hide the collapse toggle. */
    collapsible?: boolean
}

export const SideNav = forwardRef<HTMLElement, SideNavProps>(
    ({expanded, defaultExpanded = true, onExpandedChange, brand, children, footer, collapsible = true, className, ...props}, ref) => {
        const [internal, setInternal] = useState(defaultExpanded)
        const isExpanded = expanded ?? internal
        const toggle = () => {
            if (expanded === undefined) setInternal(!isExpanded)
            onExpandedChange?.(!isExpanded)
        }
        return (
            <SideNavContext.Provider value={{expanded: isExpanded}}>
                <TooltipProvider>
                    <nav
                        ref={ref}
                        aria-label="Primary"
                        data-expanded={isExpanded || undefined}
                        className={cn(
                            "flex h-full flex-col gap-density-md border-r border-stroke-neutral-subtle bg-surface-primary-elevation-1 px-md py-lg text-text-primary transition-[width] duration-300",
                            isExpanded ? "w-[290px]" : "w-[96px]",
                            className,
                        )}
                        {...props}
                    >
                        {brand != null && <div className="flex h-[40px] items-center px-md">{brand}</div>}
                        <div className="flex flex-1 flex-col gap-density-3xs">{children}</div>
                        {footer != null && <div className="flex flex-col items-center">{footer}</div>}
                        {collapsible && (
                            <div className={cn("flex", isExpanded ? "justify-end" : "justify-center")}>
                                <IconButton
                                    hierarchy="tertiary"
                                    size="sm"
                                    circle
                                    icon={isExpanded ? CaretLeftIcon : CaretRightIcon}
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
