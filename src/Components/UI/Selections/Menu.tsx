import {type ComponentProps, forwardRef, type ReactElement, type ReactNode, type Ref, useCallback, useMemo, useRef, useState} from 'react'
import {Menu as BaseMenu} from '@base-ui/react/menu'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {useScrollFade} from '../../../lib/useScrollFade'
import {useTokenScope} from '../../../lib/tokenScope'
import {SearchBar, type SearchBarSize} from '../SearchBar/SearchBar'
import {useChosenInMiddle, useOpenState} from './chosenInMiddle'
import {
    MenuItemFilterContext,
    MenuItemHostContext,
    type MenuItemGroupHostProps,
    type MenuItemHostItemProps,
    type MenuItemSize,
    type MenuItemType,
} from './MenuItem'

/**
 * Menu — mirrors the Figma `Menu` set (Size: Small · Medium · Large ·
 * Display): the floating surface that holds MenuItems, with an optional
 * search bar on top.
 *
 * Two components share the surface:
 *
 * - `MenuSurface` — the surface inline, no popup. Items inside are the real
 *   standalone controls (checkbox / radio / toggle rows), so a settings
 *   panel or a filter card is a `MenuSurface` full of `MenuItem`s.
 *   `search` adds the Figma search bar and filters the rows by label as you
 *   type. Also what the Dropdown's popup is made of.
 * - `Menu` — a popup on Base UI Menu: `trigger` opens it, items are
 *   `Menu.Item` (actions), `Menu.CheckboxItem` (`type="checkbox"`) or
 *   `Menu.RadioItem` (inside a `MenuItemGroup`); arrow keys, typeahead,
 *   Escape, click-outside and focus return are Base UI's. A `menu` role
 *   can't contain a text input, so `Menu` has no `search` — a searchable
 *   list of options is a `Dropdown searchable` (a combobox).
 *
 * Surface: `corner-lg`, `stroke-subtle` outline, `surface-primary-elevation-1`
 * fill with the Mist Shadow md (drop shadows + backdrop blur + the 16px
 * inner glow); items sit edge to edge (`pill={false}`) with `density-3xs`
 * between them (`density-xs` at Large / Display) inside `density-sm` /
 * `density-md` vertical padding. The search bar is the Search Bar
 * component at sm / md / lg / lg inside `xs` / `xs` / `sm` / `md` side
 * padding with `density-2xs` (Display `density-xs`) under it. Figma's width is 247 (Display 300) — pass `className="w-full"`
 * to fill a container; a Dropdown popup matches its trigger width, a Menu popup keeps this width.
 */
export const menuSurfaceStyles = cva(
    ["relative flex flex-col overflow-clip rounded-lg border text-text-primary mist-shadow-md"],
    {
        variants: {
            size: {
                sm: "w-[247px] py-density-sm gap-density-3xs",
                md: "w-[247px] py-density-md gap-density-3xs",
                lg: "w-[247px] py-density-md gap-density-xs",
                display: "w-[300px] py-density-md gap-density-xs",
            },
            /**
             * ⚠️ A menu was themed with no way out, the same as the card was.
             * `surface-primary-elevation-1` over `stroke-subtle` is right on
             * a themed panel and wrong on a neutral one — a green popup
             * opening out of a neutral card is the tint sneaking back in
             * through a component nobody thought to re-read. Products were
             * overriding it through `menuClassName`.
             */
            generic: {
                true: "bg-surface-elevation-1 border-stroke-neutral-subtle",
                false: "bg-surface-primary-elevation-1 border-stroke-subtle",
            },
        },
        defaultVariants: {size: "sm", generic: false},
    },
)

export type MenuSurfaceVariantProps = VariantProps<typeof menuSurfaceStyles>

/**
 * The list of rows inside a popup: what scrolls when the rows don't fit, so the surface (its padding, border, shadow
 * and corners) never does. `gap-[inherit]` takes the surface's row gap.
 *
 * ★ Where rows are hidden above or below, that edge fades (`scroll-fade`, told which edges by `useScrollFade`): a
 * Dropdown's list since Tej's "Fade the Cut Edges" (2026-12-08), a Menu's since his "Add the Fade" (2026-12-09). The
 * ramp is `space-5xl`, and `scroll-py-5xl` is the same length on purpose: a row the keyboard moves to is scrolled clear
 * of the ramp, so the row a reader is ON is never the dim one. It is a scroll offset, not padding: it takes no room.
 */
export const MENU_LIST_CLASS =
    "flex min-h-0 flex-col gap-[inherit] overflow-y-auto overscroll-contain scrollbar-subtle scroll-fade scroll-py-5xl outline-none"

/** Enter / exit motion for popups built on the surface (Base UI `data-starting-style` / `data-ending-style`). */
export const menuPopupMotion =
    "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95"

/**
 * Search bar slot per size (Figma: side padding xs / xs / sm / md; bar sm / md / lg / lg;
 * bottom padding density-2xs, density-xs at Display — plus the surface gap before the first row).
 */
// The search bar a menu of each size holds: the same bars as before the control scale (docs/size-scale-migration.md
// — the old Small, Medium and Large search bars are `xs`, `sm` and `md` now). Menus keep their own row scale.
export const menuSearchSlot: Record<MenuItemSize, {className: string; size: SearchBarSize}> = {
    sm: {className: "px-xs pb-density-2xs", size: "xs"},
    md: {className: "px-xs pb-density-2xs", size: "sm"},
    lg: {className: "px-sm pb-density-2xs", size: "md"},
    display: {className: "px-md pb-density-xs", size: "md"},
}

/** Gap between trigger and popup: spacing `xs`. */
export const MENU_SIDE_OFFSET = 8

export type MenuSurfaceProps = Omit<ComponentProps<"div">, "children"> & {
    /**
     * Put the popup on the GENERIC surface — `surface-elevation-1` over
     * `stroke-neutral-subtle` — instead of the branded one. Use it wherever
     * the menu opens out of a neutral panel, or the tint sneaks back in
     * through a component nobody thought to re-read.
     */
    generic?: boolean

    size?: MenuItemSize
    /** Default type for the items inside (Figma: checkbox rows). */
    type?: MenuItemType
    /** Show the search bar; a string sets its placeholder. Rows whose label doesn't contain the query are hidden. */
    search?: boolean | string
    /** Accessible name for that search bar and its landmark, when the placeholder alone wouldn't tell two surfaces apart. */
    searchLabel?: string
    searchValue?: string
    onSearchChange?: (query: string) => void
    /** Custom filter. Default: case-insensitive "contains". */
    filter?: (label: string, query: string) => boolean
    children: ReactNode
}

const defaultFilter = (label: string, query: string) => label.toLowerCase().includes(query.trim().toLowerCase())

export const MenuSurface = forwardRef<HTMLDivElement, MenuSurfaceProps>(
    ({size = "sm", generic = false, type = "checkbox", search, searchLabel, searchValue, onSearchChange, filter = defaultFilter, className, children, ...props}, ref) => {
        const [internal, setInternal] = useState("")
        const query = searchValue ?? internal
        const setQuery = (next: string) => {
            if (searchValue === undefined) setInternal(next)
            onSearchChange?.(next)
        }
        const predicate = useMemo(() => (search && query.trim() ? (label: string) => filter(label, query) : null), [search, query, filter])
        const host = useMemo(() => ({size, type, generic}), [size, type, generic])
        const slot = menuSearchSlot[size]
        return (
            <div ref={ref} className={cn(menuSurfaceStyles({size, generic}), className)} {...props}>
                {search && (
                    <div className={slot.className}>
                        <SearchBar
                            size={slot.size}
                            generic={generic}
                            shortcut={false}
                            placeholder={typeof search === "string" ? search : "Search"}
                            aria-label={searchLabel}
                            value={query}
                            onValueChange={setQuery}
                        />
                    </div>
                )}
                <MenuItemHostContext.Provider value={host}>
                    <MenuItemFilterContext.Provider value={predicate}>{children}</MenuItemFilterContext.Provider>
                </MenuItemHostContext.Provider>
            </div>
        )
    },
)
MenuSurface.displayName = "MenuSurface"

/* ── Popup ─────────────────────────────────────────────────────────────── */

const MenuHostItem = forwardRef<HTMLElement, MenuItemHostItemProps>(
    ({type, value, selected, defaultSelected, onSelectedChange, onSelect, grouped, disabled, className, children, ...rest}, ref) => {
        const divRef = ref as Ref<HTMLDivElement>
        if (type === "checkbox") {
            return (
                <BaseMenu.CheckboxItem
                    ref={divRef}
                    checked={selected}
                    defaultChecked={defaultSelected}
                    onCheckedChange={(checked) => {
                        onSelectedChange?.(checked)
                        if (checked) onSelect?.()
                    }}
                    disabled={disabled}
                    className={className}
                    render={(rowProps, state) => <div {...rowProps} data-on={state.checked || undefined} />}
                    {...rest}
                >
                    {children}
                </BaseMenu.CheckboxItem>
            )
        }
        if (grouped) {
            return (
                <BaseMenu.RadioItem
                    ref={divRef}
                    value={value}
                    disabled={disabled}
                    className={className}
                    render={(rowProps, state) => <div {...rowProps} data-on={state.checked || undefined} />}
                    {...rest}
                >
                    {children}
                </BaseMenu.RadioItem>
            )
        }
        return (
            <BaseMenu.Item
                ref={divRef}
                onClick={onSelect}
                disabled={disabled}
                className={className}
                // A row given `selected` (the trailing check) is one of a set, so it says which is current: a
                // `menuitemradio` with `aria-checked`. Base UI's RadioItem needs a RadioGroup, so the plain item, which
                // still closes on a pick, takes the role. Without `selected` it stays a `menuitem` (an action).
                render={(rowProps) => (
                    <div {...rowProps} {...(selected === undefined ? {} : {role: "menuitemradio", "aria-checked": selected})} data-on={selected || undefined} />
                )}
                {...rest}
            >
                {children}
            </BaseMenu.Item>
        )
    },
)
MenuHostItem.displayName = "MenuHostItem"

function MenuHostGroup({value, defaultValue, onValueChange, disabled, className, children}: MenuItemGroupHostProps) {
    return (
        <BaseMenu.RadioGroup
            value={value}
            defaultValue={defaultValue}
            onValueChange={onValueChange ? (next) => onValueChange(String(next)) : undefined}
            disabled={disabled}
            className={className}
        >
            {children}
        </BaseMenu.RadioGroup>
    )
}

export type MenuProps = {
    /**
     * Put the popup on the GENERIC surface — `surface-elevation-1` over
     * `stroke-neutral-subtle` — instead of the branded one. Use it wherever
     * the menu opens out of a neutral panel, or the tint sneaks back in
     * through a component nobody thought to re-read.
     */
    generic?: boolean

    /** The element that opens the menu. It must forward its ref and spread props (every Drydock control does). */
    trigger: ReactElement
    size?: MenuItemSize
    /** Default type for the items inside. `single` = plain action items (a trailing check while `selected`). */
    type?: MenuItemType
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    side?: "top" | "bottom" | "left" | "right"
    align?: "start" | "center" | "end"
    /** Trap focus and block outside interaction while open. */
    modal?: boolean
    /** Extra classes for the popup surface. */
    className?: string
    children: ReactNode
}

export function Menu({trigger, size = "sm", generic = false, type = "single", open, defaultOpen, onOpenChange, side = "bottom", align = "start", modal = false, className, children}: MenuProps) {
    const [container, triggerRef] = useTokenScope()
    const host = useMemo(() => ({size, type, generic, Item: MenuHostItem, Group: MenuHostGroup}), [size, type, generic])
    // ★ A menu cut short opens on its checked or selected row, in its middle, as a Dropdown's list does
    // (`useChosenInMiddle`; Tej's pick "Fix in Drydock", 2026-12-09), and its cut edges fade (his pick "Add the Fade",
    // the same day). The rows scroll in a list inside the surface (`MENU_LIST_CLASS`), never the surface itself.
    const listRef = useRef<HTMLDivElement | null>(null)
    const [list, setList] = useState<HTMLDivElement | null>(null)
    const attach = useCallback((element: HTMLDivElement | null) => {
        listRef.current = element
        setList(element)
    }, [])
    useScrollFade(listRef, list)
    const [isOpen, changed] = useOpenState(open, defaultOpen, onOpenChange)
    useChosenInMiddle(isOpen, list)
    return (
        <BaseMenu.Root open={open} defaultOpen={defaultOpen} onOpenChange={(next) => changed(next)} modal={modal}>
            <BaseMenu.Trigger ref={triggerRef} render={trigger} />
            <BaseMenu.Portal container={container}>
                <BaseMenu.Positioner side={side} align={align} sideOffset={MENU_SIDE_OFFSET} className="z-50 outline-none">
                    {/* A menu never grows past the room it has: Base UI hands
                        the positioner `--available-height`, so a long list
                        scrolls inside the surface instead of running off the
                        screen or being silently clipped by its own
                        `overflow-clip` (Tej, 2026-09-20 — Dock had to beat that
                        clip with an unlayered override to cap a colour menu). */}
                    <BaseMenu.Popup
                        data-slot="menu"
                        className={cn(menuSurfaceStyles({size, generic}), "max-h-[var(--available-height)]", menuPopupMotion, "outline-none", className)}
                    >
                        <div ref={attach} data-menu-list="" className={MENU_LIST_CLASS}>
                            <MenuItemHostContext.Provider value={host}>{children}</MenuItemHostContext.Provider>
                        </div>
                    </BaseMenu.Popup>
                </BaseMenu.Positioner>
            </BaseMenu.Portal>
        </BaseMenu.Root>
    )
}
