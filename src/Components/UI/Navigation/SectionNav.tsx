import {Children, type ComponentProps, createContext, forwardRef, isValidElement, type ReactElement, type ReactNode, useContext, useId, useState} from 'react'
import {Collapsible} from '@base-ui/react/collapsible'
import {CaretDownIcon} from '@phosphor-icons/react'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {cva} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {NavPickProvider, useNavItem} from '../../../lib/navPress'
import {RenderAs} from '../../../lib/renderAs'

/**
 * SectionNav — the navigation INSIDE a body of content: a handbook's or a doc site's chapters and their pages, or one
 * long page's sections. Tej, 2026-12-16: one component with one base and two variants, built from the CombJelly
 * Handbook's two side lists (its contents on the left, "On This Page" on the right).
 *
 * - `contents`: groups (`SectionNavGroup`: an icon, a title, a caret) that open to their links. The group holding the
 *   current link starts open, reads `text-primary`, and opens on its own when the current link moves into it. Links
 *   are pages, so the current one is `aria-current="page"` and semibold.
 * - `outline`: one list of links with its label shown above it ("On This Page"). Links are places on this page, so the
 *   current one is `aria-current="location"`, and it keeps its weight: a scroll-spy moves it often, and a weight
 *   change would re-wrap the list under the reader. Its mark is the app's `active` alone (no pick at once).
 *
 * Both draw the same rail: a 1px `stroke-neutral-subtle` line down the links' left, and the current link's 2px bar on
 * it, in `primary-ink` (tinted) or `text-primary` (generic). Links rest at `text-tertiary` and hover to `text-primary`,
 * ink only; held shows the bar faintly. A group's title takes a see-through fill on hover (10 %), one rung deeper held
 * (25 %) (CLAUDE.md, "Pressed and Other States"). A pick shows at once (src/lib/navPress.tsx), as in every Drydock nav.
 *
 * It is not a tab bar (tabs switch a panel in place: PillTabBar, vertical or not), not the app's own navigation
 * (SideNav, TopNav, BottomNav, NavSideDrawer), and not a content disclosure (Accordion). SectionNav.mdx has the table.
 */

export type SectionNavVariant = "contents" | "outline"

const SectionNavContext = createContext<{variant: SectionNavVariant; generic: boolean}>({variant: "contents", generic: false})
/** Set inside a list (a group's panel, or an outline), so an item knows to be an `li`. */
const InListContext = createContext(false)

export const sectionNavItemStyles = cva(
    [
        // The 2px bar sits ON the list's 1px rail: pulled left over it, transparent until the link is current.
        "-ml-px block border-l-2 border-transparent py-density-2xs pr-sm pl-md text-left no-underline no-touch-callout",
        // Never under 44 under a finger (as MenuItem and Checkbox, Tej 2026-12-10): the row grows, the text centred in it.
        "pointer-coarse:flex pointer-coarse:min-h-11 pointer-coarse:items-center",
        // Ink only, as the Handbook's links: rest `text-tertiary`, hover and current `text-primary`. Held, the bar
        // shows faintly (one rung under the chosen bar), as a held ClassicTab shows a faint underline.
        "text-text-tertiary hover:text-text-primary pressed:text-text-primary data-active:text-text-primary",
        // Listed, never `transition-all` (CLAUDE.md: a registered colour fades only when it is named).
        "transition-[color,border-color] duration-200 pressable pressed:duration-100",
        // Inside the ring: a group's panel clips what overhangs it while it folds.
        // No `outline-none` (Tailwind v4: it sets the outline style to none, and the ring then draws nothing).
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-ink",
    ],
    {
        variants: {
            variant: {
                // A page's link turns semibold when it's the page you're on.
                contents: "body-sm data-active:body-sm-semibold",
                // A section's keeps its weight: the scroll-spy moves it, and a weight change re-wraps the list.
                outline: "body-sm",
            },
            generic: {
                false: "pressed:border-surface-transparent-primary-action-50 data-active:border-primary-ink data-active:pressed:border-primary-ink",
                true: "pressed:border-surface-transparent-primary-50-inverted data-active:border-text-primary data-active:pressed:border-text-primary",
            },
        },
        defaultVariants: {variant: "contents", generic: false},
    },
)

export const sectionNavGroupTriggerStyles = cva(
    [
        "group/section-title flex w-full items-center gap-sm rounded-md px-sm py-density-xs text-left body-sm-semibold no-touch-callout",
        "pointer-coarse:min-h-11",
        "hover:text-text-primary pressed:text-text-primary",
        "transition-[color,background-color] duration-200 pressable pressed:duration-100",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
    ],
    {
        variants: {
            current: {
                true: "text-text-primary",
                false: "text-text-secondary",
            },
            generic: {
                false: "hover:bg-surface-transparent-primary-action-10 pressed:bg-surface-transparent-primary-action-25",
                true: "hover:bg-surface-transparent-primary-10-inverted pressed:bg-surface-transparent-primary-25-inverted",
            },
        },
        defaultVariants: {current: false, generic: false},
    },
)

export type SectionNavItemProps = Omit<ComponentProps<"a">, "children"> & {
    /** The page (contents) or the section (outline) being read. Keep it in sync with the route or the scroll. */
    active?: boolean
    /** Base UI style `render`: the element to render onto, such as a router `NavLink`. It must forward its ref and spread props. */
    render?: ReactElement
    children: ReactNode
}

export const SectionNavItem = forwardRef<HTMLAnchorElement, SectionNavItemProps>(
    ({active = false, render, className, children, onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu, ...props}, ref) => {
        const {variant, generic} = useContext(SectionNavContext)
        const inList = useContext(InListContext)
        // A pick shows at once, and a long hold opens the link (src/lib/navPress.tsx).
        const {shown, handlers} = useNavItem<HTMLAnchorElement>(active, {onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu}, render)
        const link = (
            <RenderAs
                render={render}
                as="a"
                ref={ref}
                // A page in contents, a place on this page in an outline. The app's `active`, never the pick: it says
                // which page this IS. A caller's own `aria-current` (in `props`) wins.
                aria-current={active ? (variant === "outline" ? "location" : "page") : undefined}
                data-active={shown || undefined}
                className={cn(sectionNavItemStyles({variant, generic}), className)}
                {...props}
                {...handlers}
            >
                {children}
            </RenderAs>
        )
        return inList ? <li>{link}</li> : link
    },
)
SectionNavItem.displayName = "SectionNavItem"

export type SectionNavGroupProps = Omit<ComponentProps<"div">, "title" | "children"> & {
    /** The group's name, in Title Case. Long titles wrap; they are never cut short. */
    title: ReactNode
    /** A Phosphor icon that names the group's subject. */
    icon?: Icon
    /** Default `light`, as every Drydock icon. */
    iconWeight?: IconWeight
    /** Whether the current link is in this group. Unset, it's read from the items' `active` (they must be the group's
        own children; an array from `map` is fine). Pass it when items are wrapped in your own components. */
    current?: boolean
    /** Controlled open state. Controlled, opening the group when the current link moves into it is yours. */
    open?: boolean
    /** Unset, the group starts open when it holds the current link. */
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** `SectionNavItem`s. */
    children: ReactNode
}

export const SectionNavGroup = forwardRef<HTMLDivElement, SectionNavGroupProps>(
    ({title, icon: GroupIcon, iconWeight = "light", current, open, defaultOpen, onOpenChange, children, className, ...props}, ref) => {
        const {generic} = useContext(SectionNavContext)
        const holdsCurrent = current ?? Children.toArray(children).some((child) => isValidElement<{active?: boolean}>(child) && child.props.active === true)
        const [internal, setInternal] = useState(defaultOpen ?? holdsCurrent)
        // The current link moved into this group: open it, as a reader walking to the next chapter expects. Groups
        // opened by hand stay open. (Adjusting state while rendering, React's pattern for state that follows a prop.)
        const [seen, setSeen] = useState(holdsCurrent)
        if (seen !== holdsCurrent) {
            setSeen(holdsCurrent)
            if (holdsCurrent && open === undefined && !internal) setInternal(true)
        }
        const isOpen = open ?? internal
        return (
            <Collapsible.Root
                ref={ref}
                open={isOpen}
                onOpenChange={(next) => {
                    if (open === undefined) setInternal(next)
                    onOpenChange?.(next)
                }}
                data-current={holdsCurrent || undefined}
                className={cn("flex flex-col", className)}
                {...props}
            >
                <Collapsible.Trigger className={sectionNavGroupTriggerStyles({current: holdsCurrent, generic})}>
                    {GroupIcon && (
                        <GroupIcon
                            aria-hidden
                            size={18}
                            weight={iconWeight}
                            // Held, the brand ink steps up to `text-primary`: on the 25 % fill it read under 4.5:1 in
                            // CombJelly light (CLAUDE.md, "Keep Text Readable").
                            className={cn("shrink-0 transition-colors duration-200", !generic && "text-primary-ink group-pressed/section-title:text-text-primary")}
                        />
                    )}
                    <span className="min-w-0 flex-1">{title}</span>
                    <CaretDownIcon
                        aria-hidden
                        size={14}
                        weight="light"
                        className={cn("shrink-0 text-text-tertiary transition-transform duration-200 motion-reduce:transition-none", !isOpen && "-rotate-90")}
                    />
                </Collapsible.Trigger>
                {/* Closed, its links stay findable: the browser's Find opens the group on a match. */}
                <Collapsible.Panel
                    hiddenUntilFound
                    className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
                >
                    <ul className="ml-lg flex flex-col border-l border-stroke-neutral-subtle py-density-3xs">
                        <InListContext.Provider value={true}>{children}</InListContext.Provider>
                    </ul>
                </Collapsible.Panel>
            </Collapsible.Root>
        )
    },
)
SectionNavGroup.displayName = "SectionNavGroup"

export type SectionNavProps = Omit<ComponentProps<"nav">, "children"> & {
    /** `contents` (default): groups that open to their links, for a handbook's or a doc site's pages. `outline`: one
        list of a page's sections, with its label shown above it. */
    variant?: SectionNavVariant
    /** The landmark's name, in Title Case. Default "Contents", or "On This Page" for an outline. */
    label?: string
    /** Show the label above the list. Default: shown for an outline, hidden for contents. */
    showLabel?: boolean
    /** Neutral bar, icons and fills instead of brand-tinted, for internal tools and text-heavy pages (Tej, 2026-10-31). */
    generic?: boolean
    /** `SectionNavGroup`s for contents; `SectionNavItem`s for an outline. */
    children?: ReactNode
}

export const SectionNav = forwardRef<HTMLElement, SectionNavProps>(
    ({variant = "contents", label, showLabel, generic = false, className, children, ...props}, ref) => {
        const name = label ?? (variant === "outline" ? "On This Page" : "Contents")
        const shown = showLabel ?? variant === "outline"
        const headingId = useId()
        const list = (
            <nav
                ref={ref}
                // A shown label names the landmark itself, so a screen reader doesn't read it twice.
                aria-label={shown ? undefined : name}
                aria-labelledby={shown ? headingId : undefined}
                data-variant={variant}
                className={cn("flex flex-col", variant === "outline" ? "gap-density-xs" : "gap-density-3xs", className)}
                {...props}
            >
                {shown && (
                    <p id={headingId} className="body-xs-semibold text-text-tertiary">
                        {name}
                    </p>
                )}
                {variant === "outline" ? (
                    <ul className="flex flex-col border-l border-stroke-neutral-subtle">
                        <InListContext.Provider value={true}>{children}</InListContext.Provider>
                    </ul>
                ) : (
                    children
                )}
            </nav>
        )
        return (
            <SectionNavContext.Provider value={{variant, generic}}>
                {/* A page's link shows a pick at once, as every Drydock nav's does. An outline's mark follows the app's
                    scroll-spy alone: a pick would show the section clicked, then fall back to each one the scroll passes
                    on its way there. The app sets `active` on the click instead (SectionNav.mdx, "Scroll-Spy"). */}
                {variant === "contents" ? <NavPickProvider>{list}</NavPickProvider> : list}
            </SectionNavContext.Provider>
        )
    },
)
SectionNav.displayName = "SectionNav"
