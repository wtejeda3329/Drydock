/* eslint-disable react-hooks/refs -- false positive: `p` is the engine's plain props object (EngineProps), not a ref */
import {Fragment, type ComponentProps, type CSSProperties, forwardRef, type ReactNode, type Ref, useCallback, useEffect, useMemo, useRef, useState} from "react"
import {Combobox} from '@base-ui/react/combobox'
import {Field} from '@base-ui/react/field'
import {Select} from '@base-ui/react/select'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {CaretDownIcon, InfoIcon, MagnifyingGlassIcon, WarningCircleIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {useScrollFade} from '../../../lib/useScrollFade'
import {controlMinHeight} from '../../../lib/controlSize'
import {useTokenScope} from '../../../lib/tokenScope'
import {searchBarStyles, searchBarIconSize} from '../SearchBar/SearchBar'
import {RequiredMark} from '../TextField/RequiredMark'
import {Tooltip} from '../Tooltip/Tooltip'
import {MENU_SIDE_OFFSET, menuPopupMotion, menuSearchSlot, menuSurfaceStyles} from './Menu'
import {MenuItem, MenuItemHostContext, type MenuItemHost, type MenuItemHostItemProps, type MenuItemSize} from './MenuItem'

/**
 * Dropdown — mirrors the Figma `Dropdown` set 1:1
 * (State: Default · Hover · Single-Value · Multi-Value · Active × Size:
 * Small · Medium · Large · Display, with the optional label, label tooltip
 * and leading icon). The trigger is a pill text field; open, it shows the
 * `Menu` surface with MenuItem rows and, when `searchable`, the search bar.
 *
 * Two Base UI engines behind one API:
 * - **Select** (default) — a `button` trigger with `aria-expanded`, a
 *   `listbox` popup, arrow keys + typeahead, Enter picks, Escape closes;
 *   `multiple` keeps the popup open while toggling checkbox rows.
 * - **Combobox** (`searchable`) — the same trigger, but the popup opens with
 *   the Search Bar focused; typing filters `options` (Base UI's own filter),
 *   arrow keys move through the matches, Enter picks.
 *
 * `label` is wired to the trigger through Base UI Field; `helper` becomes
 * its description.
 *
 * Trigger: `surface-transparent-primary-10` fill, `stroke-primary` outline,
 * `px-md py-density-md` (Display `px-xl`), body medium lg / xl / 2xl or
 * display sm; placeholder in `text-tertiary`, a value in `text-primary`;
 * Hover lifts the fill to `-25` and the outline to
 * `surface-transparent-primary-action-50` (Tej 2026-09-07); Active (open) turns the outline
 * `primary-action` and flips the caret. Caret / leading icon: 18·16 /
 * 20·18 / 20·20 / 28·28, Light, in `text-secondary`. Multi-Value shows
 * "N Selected". The popup matches the trigger's width and sits `xs` below.
 */
export const dropdownTriggerStyles = cva(
    [
        "group flex w-full items-center rounded-pill border",
        "px-md text-left text-text-tertiary cursor-pointer select-none outline-none transition-[border-color,background-color,color,box-shadow] duration-300",
        "data-filled:text-text-primary",
        // ⚠️ `group-data-invalid`, matching TextField's box. The flag lives on
        // `Field.Root` two levels up, so the trigger reads it through the
        // group rather than carrying its own state — that is what keeps one
        // `error` prop colouring the label, the icon and the border together.
        "group-data-invalid:border-status-error",
        "data-disabled:opacity-40 data-disabled:pointer-events-none disabled:opacity-40 disabled:pointer-events-none",
    ],
    {
        variants: {
            // ★ The trigger's height is the control scale (src/lib/controlSize.ts, Tej 2026-10-31), as tall as a
            // TextField of the same size. They were 55 / 58 / 61 / 76; each step keeps the look of the old size that
            // maps to it (docs/size-scale-migration.md): `lg` the old Medium, `xl` the old Large, `display` the old
            // Display, now `2xl` (72) tall.
            size: {
                sm: [controlMinHeight.sm, "gap-2xs body-sm-medium"],
                md: [controlMinHeight.md, "gap-2xs body-sm-medium"],
                lg: [controlMinHeight.lg, "gap-2xs body-md-medium"],
                xl: [controlMinHeight.xl, "gap-2xs body-lg-medium"],
                display: [controlMinHeight["2xl"], "gap-xs px-xl display-3xl-medium"],
            },
            /**
             * Neutral instead of brand-tinted (Tej, 2026-10-31), as `TextField generic`: a 10 % neutral fill and the
             * neutral stroke, a brighter neutral outline on hover, a strong one while open. Active beats hover: the
             * pointer is still over the trigger after the click.
             */
            generic: {
                false: [
                    "border-stroke-primary bg-surface-transparent-primary-10",
                    "hover:bg-surface-transparent-primary-25 hover:border-surface-transparent-primary-action-50",
                    "data-popup-open:bg-surface-transparent-primary-10! data-popup-open:border-primary-action! focus-visible:border-primary-action",
                ],
                true: [
                    "border-stroke-neutral-primary bg-surface-transparent-neutral-10",
                    "hover:bg-surface-transparent-primary-10-inverted hover:border-surface-transparent-primary-50-inverted",
                    "data-popup-open:bg-surface-transparent-neutral-10! data-popup-open:border-text-secondary! focus-visible:border-text-secondary",
                ],
            },
        },
        defaultVariants: {size: "sm", generic: false},
    },
)

export type DropdownVariantProps = VariantProps<typeof dropdownTriggerStyles>
/** The trigger's sizes on the control scale. The menu's rows keep their own scale: an `xl` trigger opens `lg` rows. */
export type DropdownSize = MenuItemSize | "xl"

/** Icon sizes per size (Figma: leading 16 / 18 / 20 / 28, caret 18 / 20 / 20 / 28). */
export const dropdownIconSize: Record<DropdownSize, {leading: number; caret: number}> = {
    sm: {leading: 16, caret: 18},
    md: {leading: 16, caret: 18},
    lg: {leading: 18, caret: 20},
    xl: {leading: 20, caret: 20},
    display: {leading: 28, caret: 28},
}

export type DropdownOption = {
    value: string
    label: string
    disabled?: boolean
    /** Inline style for the row — e.g. render a typeface option in its own face. */
    style?: CSSProperties
    /** Rich content for the row (swatches, a caption); `label` still names it for search, assistive tech and the trigger. */
    render?: ReactNode
    /** Draw a divider line above this row — the start of a new group (e.g. user-made brands after the shipped ones). */
    dividerBefore?: boolean
    /**
     * Extra words a `searchable` Dropdown matches on, never shown — so the row
     * can read "Türkiye" and still be found by "Turkey", or "United States" by
     * "USA", without putting the alias in brackets in the label.
     */
    keywords?: string[]
}

/** Case- and accent-insensitive, so "turkiye" finds "Türkiye". */
const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

/** A hairline between groups of rows, edge to edge. */
const DropdownDivider = () => <div role="separator" aria-orientation="horizontal" className="my-density-2xs h-px w-full shrink-0 bg-stroke-subtle" />

export type DropdownValue = string | string[] | null

export type DropdownProps = {
    /** Figma Size. */
    size?: DropdownSize
    options: readonly DropdownOption[]
    /** Checkbox rows; the value is a `string[]` and the popup stays open while picking. */
    multiple?: boolean
    /** Glyph style for single selection: trailing check (Figma Single-Select, default) or leading radio. */
    type?: "single" | "radio"
    value?: DropdownValue
    defaultValue?: DropdownValue
    onValueChange?: (value: DropdownValue) => void
    /** Shown while nothing is selected. */
    placeholder?: ReactNode
    /** Label above the trigger. */
    label?: ReactNode
    /** Info icon beside the label that shows this in a tooltip. */
    tooltip?: ReactNode
    /** Helper text under the trigger. */
    helper?: ReactNode
    /**
     * Error message under the trigger; also puts the field in its error
     * state. Replaces `helper` while there is one, exactly as `TextField`
     * does.
     *
     * ⚠️ `TextField` had this and `Dropdown` did not, so a form with one of
     * each could not report a problem consistently — which is a strange
     * thing for two controls in one system. Products were rendering the
     * message by hand in TextField's own classes and pushing the ARIA onto
     * the trigger through `triggerProps`.
     */
    error?: ReactNode
    /** Error state without a message. */
    invalid?: boolean
    /** Search bar at the top of the popup that filters the options (switches the engine to Base UI Combobox). */
    searchable?: boolean
    /** Content pinned at the top of the list — under the search bar when `searchable` (a filter row, a hint). */
    popupHeader?: ReactNode
    searchPlaceholder?: string
    /** Message when the search matches nothing. */
    emptyMessage?: ReactNode
    /** Trigger text for `multiple` once something is selected. */
    formatMultiple?: (count: number, values: string[]) => ReactNode
    icon?: Icon
    iconWeight?: IconWeight
    /** Extra classes for the leading icon (e.g. a brand-coloured dot: `text-primary-action`). */
    iconClassName?: string
    disabled?: boolean
    required?: boolean
    /** Accessible name for the trigger when there is no visible `label` (a labelled dropdown is named by its label). */
    "aria-label"?: string
    "aria-labelledby"?: string
    name?: string
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** Class for the trigger. */
    className?: string
    /** Neutral trigger AND menu instead of brand-tinted, for internal tools and text-heavy pages (Tej, 2026-10-31). Default false. */
    generic?: boolean
    /**
     * Open the popup on the GENERIC surface rather than the branded one, with a branded trigger.
     * A green menu dropping out of a neutral panel is the tint sneaking back
     * in through a component nobody thought to re-read. `generic` covers it.
     */
    genericMenu?: boolean
    /** Class for the outer field (label + trigger + helper). */
    fieldClassName?: string
    /** Class for the popup surface (e.g. `h-[80vh] w-[360px]` for a tall side panel). */
    menuClassName?: string
    /**
     * Which side of the trigger the popup opens on. `bottom` (default) hangs under the trigger at the trigger's width
     * and, with no room there, opens over it; with room on neither side it takes the roomier of the two and its list
     * scrolls. It never opens beside the trigger on its own, and its list shows about eight rows and a half at most.
     * `left` / `right` open beside it at the surface's own width — for long, rich lists (a typeface picker) that need
     * more height than the space under the trigger: no cap on the list, and Base UI flips to the other side, then
     * falls back below, when the viewport has no room.
     */
    popupSide?: "top" | "bottom" | "left" | "right"
    /** How the popup lines up with the trigger along the other axis. */
    popupAlign?: "start" | "center" | "end"
    /** Extra props for the trigger (e.g. `data-hover` / `data-popup-open` to render a state statically). */
    triggerProps?: ComponentProps<"button">
}

/* ── Host items: the row inside each engine's list ─────────────────────── */

type HostItemRest = Omit<MenuItemHostItemProps, "type" | "selected" | "defaultSelected" | "onSelectedChange" | "grouped" | "ref">
const ROW_ONLY_KEYS = ["type", "selected", "defaultSelected", "onSelectedChange", "grouped", "ref"] as const
const stripRowProps = (props: MenuItemHostItemProps): HostItemRest => {
    const rest: Record<string, unknown> = {...props}
    for (const key of ROW_ONLY_KEYS) delete rest[key]
    return rest as HostItemRest
}

const ComboboxHostItem = forwardRef<HTMLElement, MenuItemHostItemProps>((props, ref) => {
    const {value, onSelect, disabled, className, children, ...rest} = stripRowProps(props)
    return (
        <Combobox.Item
            ref={ref as Ref<HTMLDivElement>}
            value={value}
            disabled={disabled}
            onClick={onSelect}
            className={className}
            render={(rowProps, state) => <div {...rowProps} data-on={state.selected || undefined} />}
            {...rest}
        >
            {children}
        </Combobox.Item>
    )
})
ComboboxHostItem.displayName = "ComboboxHostItem"

const SelectHostItem = forwardRef<HTMLElement, MenuItemHostItemProps>((props, ref) => {
    const {value, onSelect, disabled, className, children, ...rest} = stripRowProps(props)
    return (
        <Select.Item
            ref={ref as Ref<HTMLDivElement>}
            value={value}
            disabled={disabled}
            onClick={onSelect}
            className={className}
            render={(rowProps, state) => <div {...rowProps} data-on={state.selected || undefined} />}
            {...rest}
        >
            {children}
        </Select.Item>
    )
})
SelectHostItem.displayName = "SelectHostItem"

const defaultFormatMultiple = (count: number) => `${count} Selected`

/**
 * The option list scrolls inside the popup (header and search stay pinned) once the popup hits its height cap.
 *
 * ★ Where options are hidden above or below, that edge fades (Tej, 2026-12-08, "the way sheets do"): `scroll-fade`,
 * told which edges by `useScrollFade` in `useListOpening`. The fade's ramp is `space-5xl`, and `scroll-py-5xl` is the
 * same length on purpose: a row the keyboard moves to is scrolled clear of the ramp, so the option a reader is ON is
 * never the dim one. It is a scroll offset, not padding, so it takes no room and follows the ramp, not the density.
 */
const LIST_CLASS = "flex min-h-0 flex-col gap-[inherit] overflow-y-auto overscroll-contain scrollbar-subtle scroll-fade scroll-py-5xl outline-none"
/**
 * ★ A list under or over its trigger shows eight rows and a half at most, then scrolls (Tej, 2026-12-08). A list of 23
 * hours used to be as tall as the room it was given, which under a field in a tall window is most of the screen. The
 * half row is on purpose: a row cut in two says there is more. The cap is the LIST's, so the search bar and a
 * `popupHeader` stay pinned above it and a searchable dropdown shows as many rows as a plain one. It is counted in
 * rows (`menu-list-cap` in utilities.css): the list wears its rows' text style and their gap, and the utility does
 * the sum, so it holds in every brand, density and size, and under a finger, where a Small row is 44. Where the room
 * is less, the room wins (`--available-height` on the popup). A popup beside its trigger (`popupSide` left / right)
 * is a panel sized by its caller and has no cap.
 *
 * ⚠️ These follow `menuItemStyles` (the text style) and `menuSurfaceStyles` (the gap) for each size: change one,
 * change the other, or the list stops being eight rows and a half. The Long List story counts the rows.
 */
const LIST_CAP: Record<MenuItemSize, string> = {
    sm: "menu-list-cap body-sm-medium",
    md: "menu-list-cap body-md-medium",
    lg: "menu-list-cap body-lg-medium [--dd-menu-list-gap:var(--dd-density-xs)]",
    display: "menu-list-cap header-2xl-medium [--dd-menu-list-gap:var(--dd-density-xs)]",
}
/** Keep the popup this far from the viewport edge. */
const POPUP_COLLISION_PADDING = 12
/**
 * ★ Under or over the trigger, and nowhere else (Tej, 2026-12-08). The rule per case:
 * 1. it fits under the trigger → under;
 * 2. it doesn't, and fits over → over;
 * 3. it fits neither → whichever of the two has more room, as tall as that room, and the list scrolls.
 * It used to fall back to the SIDE in case 3 (`fallbackAxisSide: "end"`), where "the room" is the whole window: Dock's
 * hour lists opened beside their field, 976 tall in a window of 1000.
 */
const COLLISION_STACKED = {side: "flip", align: "shift", fallbackAxisSide: "none"} as const
/** Beside the trigger (`popupSide` left / right): flips to the other side, then falls back below. */
const COLLISION_BESIDE = {side: "flip", align: "shift", fallbackAxisSide: "end"} as const

/* ── Shared pieces ─────────────────────────────────────────────────────── */

/** How long after opening the popup is still settling into its place and size. */
const SETTLE_MS = 300
/** What a reader does to a list: after any of these, nothing here moves it. */
const READER_ACTS = ["keydown", "wheel", "touchstart", "pointerdown"] as const

/**
 * ★ A long list opens on what is chosen, in its MIDDLE (Tej, 2026-12-08, his pick over "the last visible row"). Base
 * UI brings the chosen row into view by the shortest way, which leaves it on the list's last row: nothing showed that
 * later options sat below it. In the middle there are options to see on both sides. Near either end of the list it
 * sits as near the middle as the list allows.
 *
 * Base UI does its own scroll at the list's full height, sometimes before the popup is cut to the room and sometimes
 * after (measured: a list cut to four rows opened on its first row with 3:00 PM chosen). So for the popup's first
 * moments (`SETTLE_MS`) the row is put back in the middle after any scroll of the list, moving only the list itself
 * — never the page.
 *
 * ★ And until the reader does something, after any change of the list's SIZE, however late it comes. Measured in
 * real Safari (2026-12-08, Dock's New Event on an iPhone): the sheet opens with the keyboard up, so a list opened
 * from it is fitted to the half screen above the keyboard — a row and a half — and is given the whole screen when
 * the keyboard has gone, 545 ms after the tap. That is past the first moments, and the list grew downward from where
 * it was: the chosen time was left on its first row. A list nobody has touched has no place of its own to keep.
 *
 * The moment the reader does anything (`READER_ACTS`) the list is theirs: nothing here moves it again, whatever
 * changes size afterwards (a tap on Search raises the keyboard and shortens the list — it stays where they left it).
 *
 * ★ It also tells the list which of its edges hide options, for the fade (`scroll-fade` in `LIST_CLASS`).
 *
 * Returns what to pass the list as `ref`, and what to pass the root as `onOpenChange`.
 */
function useListOpening(open: boolean | undefined, defaultOpen: boolean | undefined, onOpenChange: ((open: boolean) => void) | undefined) {
    const listRef = useRef<HTMLElement | null>(null)
    const [list, setList] = useState<HTMLElement | null>(null)
    const attach = useCallback((element: HTMLElement | null) => {
        listRef.current = element
        setList(element)
    }, [])
    useScrollFade(listRef, list)
    const [openNow, setOpenNow] = useState(open ?? defaultOpen ?? false)
    const isOpen = open ?? openNow
    useEffect(() => {
        if (!isOpen || list === null) return
        const centre = () => {
            const chosen = list.querySelector<HTMLElement>("[data-on]")
            if (chosen === null) return
            const row = chosen.getBoundingClientRect()
            const box = list.getBoundingClientRect()
            // The popup may still be scaling in: the distance is read in the list's own pixels.
            const scale = list.offsetHeight > 0 && box.height > 0 ? box.height / list.offsetHeight : 1
            const off = (row.top + row.height / 2 - (box.top + box.height / 2)) / scale
            // Past the end of the list the browser stops where it can: as near the middle as the list allows.
            if (Math.abs(off) > 1) list.scrollTop += off
        }
        const sizes = new ResizeObserver(centre)
        sizes.observe(list)
        list.addEventListener("scroll", centre, {passive: true})
        const page = list.ownerDocument
        // Scrolls are answered only in the first moments: those are Base UI's own. A later one may be the reader's by
        // a way that sends none of READER_ACTS (a screen reader's gesture), and is left alone.
        const settle = () => list.removeEventListener("scroll", centre)
        const letGo = () => {
            sizes.disconnect()
            settle()
            for (const act of READER_ACTS) page.removeEventListener(act, letGo, true)
        }
        for (const act of READER_ACTS) page.addEventListener(act, letGo, {capture: true, passive: true})
        const settled = window.setTimeout(settle, SETTLE_MS)
        return () => {
            letGo()
            window.clearTimeout(settled)
        }
    }, [isOpen, list])
    const changed = (next: boolean) => {
        setOpenNow(next)
        onOpenChange?.(next)
    }
    return [attach, changed] as const
}

type EngineProps = {
    size: MenuItemSize
    /** The popup's search bar and rows are neutral. */
    generic: boolean
    options: readonly DropdownOption[]
    popupHeader?: ReactNode
    multiple: boolean
    value: DropdownValue
    setValue: (next: DropdownValue) => void
    labelOf: (value: string) => string
    display: (selected: DropdownValue) => ReactNode
    host: MenuItemHost
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    disabled?: boolean
    required?: boolean
    name?: string
    container?: HTMLElement
    attachTrigger: (el: HTMLButtonElement | null) => void
    triggerClassName: string
    triggerProps?: ComponentProps<"button">
    filled: boolean
    leading: ReactNode
    caret: ReactNode
    popupClassName: string
    /** The scrolling list's classes: `LIST_CLASS`, with its height cap when the popup is under or over the trigger. */
    listClassName: string
    /** Where the popup may go when it doesn't fit: `COLLISION_STACKED` or `COLLISION_BESIDE`. */
    collision: typeof COLLISION_STACKED | typeof COLLISION_BESIDE
    /** The popup renders as a dialog, which must be named (axe aria-dialog-name). */
    popupLabel: string
    side: NonNullable<DropdownProps["popupSide"]>
    align: NonNullable<DropdownProps["popupAlign"]>
    searchPlaceholder: string
    emptyMessage: ReactNode
}

function DropdownSelect(p: EngineProps) {
    const items = useMemo(() => Object.fromEntries(p.options.map((o) => [o.value, o.label])), [p.options])
    const [listRef, openChanged] = useListOpening(p.open, p.defaultOpen, p.onOpenChange)
    return (
        <Select.Root
            items={items}
            multiple={p.multiple}
            value={p.value as never}
            onValueChange={(next) => p.setValue(next as DropdownValue)}
            open={p.open}
            defaultOpen={p.defaultOpen}
            onOpenChange={(next) => openChanged(next)}
            disabled={p.disabled}
            required={p.required}
            name={p.name}
            modal={false}
        >
            <Select.Trigger ref={p.attachTrigger} data-filled={p.filled || undefined} {...p.triggerProps} className={p.triggerClassName}>
                {p.leading}
                <Select.Value className="min-w-0 flex-1 truncate">{(selected: DropdownValue) => p.display(selected)}</Select.Value>
                {p.caret}
            </Select.Trigger>
            <Select.Portal container={p.container}>
                <Select.Positioner side={p.side} align={p.align} sideOffset={MENU_SIDE_OFFSET} collisionPadding={POPUP_COLLISION_PADDING} collisionAvoidance={p.collision} alignItemWithTrigger={false} className="z-50 outline-none">
                    <Select.Popup data-slot="dropdown" aria-label={p.popupLabel} className={p.popupClassName}>
                        {p.popupHeader != null && <div className={menuSearchSlot[p.size].className}>{p.popupHeader}</div>}
                        <MenuItemHostContext.Provider value={p.host}>
                            <Select.List ref={listRef} className={p.listClassName}>
                                {p.options.map((o) => (
                                    <Fragment key={o.value}>
                                        {o.dividerBefore && <DropdownDivider />}
                                        <MenuItem value={o.value} disabled={o.disabled} style={o.style} label={o.label}>
                                            {o.render ?? o.label}
                                        </MenuItem>
                                    </Fragment>
                                ))}
                            </Select.List>
                        </MenuItemHostContext.Provider>
                    </Select.Popup>
                </Select.Positioner>
            </Select.Portal>
        </Select.Root>
    )
}

function DropdownCombobox(p: EngineProps) {
    const items = useMemo(() => p.options.map((o) => o.value), [p.options])
    const disabledValues = useMemo(() => new Set(p.options.filter((o) => o.disabled).map((o) => o.value)), [p.options])
    const styleOf = useMemo(() => new Map(p.options.filter((o) => o.style).map((o) => [o.value, o.style])), [p.options])
    const renderOf = useMemo(() => new Map(p.options.filter((o) => o.render != null).map((o) => [o.value, o.render])), [p.options])
    const dividerBefore = useMemo(() => new Set(p.options.filter((o) => o.dividerBefore).map((o) => o.value)), [p.options])
    // Everything a row answers to, folded once: its label plus its keywords.
    const searchText = useMemo(
        () => new Map(p.options.map((o) => [o.value, [o.label, ...(o.keywords ?? [])].map(fold)])),
        [p.options],
    )
    const slot = menuSearchSlot[p.size]
    const [listRef, openChanged] = useListOpening(p.open, p.defaultOpen, p.onOpenChange)
    return (
        <Combobox.Root
            items={items}
            filter={(value: string, query: string) => {
                const q = fold(query.trim())
                return q === "" || (searchText.get(value) ?? []).some((text) => text.includes(q))
            }}
            // ⚠️ Highlight the first match as you type, so Enter takes it.
            // Without this, typing "Germany" left exactly one row and Enter
            // did nothing until ArrowDown — in a checkout, somebody typing
            // their country and watching nothing happen.
            autoHighlight
            multiple={p.multiple}
            value={p.value as never}
            onValueChange={(next) => p.setValue(next as DropdownValue)}
            itemToStringLabel={p.labelOf}
            open={p.open}
            defaultOpen={p.defaultOpen}
            onOpenChange={(next) => openChanged(next)}
            disabled={p.disabled}
            required={p.required}
            name={p.name}
        >
            <Combobox.Trigger ref={p.attachTrigger} data-filled={p.filled || undefined} {...p.triggerProps} className={p.triggerClassName}>
                {p.leading}
                <span className="min-w-0 flex-1 truncate">
                    <Combobox.Value>{(selected: DropdownValue) => p.display(selected)}</Combobox.Value>
                </span>
                {p.caret}
            </Combobox.Trigger>
            <Combobox.Portal container={p.container}>
                <Combobox.Positioner side={p.side} align={p.align} sideOffset={MENU_SIDE_OFFSET} collisionPadding={POPUP_COLLISION_PADDING} collisionAvoidance={p.collision} className="z-50 outline-none">
                    <Combobox.Popup data-slot="dropdown" aria-label={p.popupLabel} className={p.popupClassName}>
                        <div className={slot.className}>
                            <div role="search" aria-label={p.searchPlaceholder} className={searchBarStyles({size: slot.size, generic: p.generic})}>
                                <MagnifyingGlassIcon size={searchBarIconSize[slot.size]} weight="regular" className="shrink-0" aria-hidden />
                                <Combobox.Input
                                    placeholder={p.searchPlaceholder}
                                    className={cn("min-w-0 flex-1 bg-transparent text-text-primary outline-none placeholder:text-text-tertiary", p.generic ? "caret-text-primary" : "caret-primary-action")}
                                />
                            </div>
                        </div>
                        {p.popupHeader != null && <div className={slot.className}>{p.popupHeader}</div>}
                        <Combobox.Empty className={cn("empty:hidden px-md py-density-sm text-text-tertiary", p.size === "display" ? "px-xl header-2xl-medium" : "body-sm-medium")}>
                            {p.emptyMessage}
                        </Combobox.Empty>
                        <MenuItemHostContext.Provider value={p.host}>
                            <Combobox.List ref={listRef} className={p.listClassName}>
                                {(item: string) => (
                                    <Fragment key={item}>
                                        {dividerBefore.has(item) && <DropdownDivider />}
                                        <MenuItem value={item} disabled={disabledValues.has(item)} style={styleOf.get(item)} label={p.labelOf(item)}>
                                            {renderOf.get(item) ?? p.labelOf(item)}
                                        </MenuItem>
                                    </Fragment>
                                )}
                            </Combobox.List>
                        </MenuItemHostContext.Provider>
                    </Combobox.Popup>
                </Combobox.Positioner>
            </Combobox.Portal>
        </Combobox.Root>
    )
}

export const Dropdown = forwardRef<HTMLButtonElement, DropdownProps>(
    (
        {
            size = "sm",
            options,
            multiple = false,
            type = "single",
            value,
            defaultValue,
            onValueChange,
            placeholder = "Select",
            label,
            tooltip,
            helper,
            error,
            invalid,
            generic = false,
            genericMenu = false,
            searchable = false,
            popupHeader,
            searchPlaceholder = "Search",
            emptyMessage = "No results",
            formatMultiple = defaultFormatMultiple,
            icon: LeadingIcon,
            iconWeight = "light",
            iconClassName,
            disabled,
            required,
            name,
            open,
            defaultOpen,
            onOpenChange,
            className,
            fieldClassName,
            menuClassName,
            popupSide = "bottom",
            popupAlign = "start",
            triggerProps: triggerPropsIn,
            "aria-label": ariaLabel,
            "aria-labelledby": ariaLabelledby,
        },
        ref,
    ) => {
        const triggerProps = ariaLabel || ariaLabelledby ? {"aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, ...triggerPropsIn} : triggerPropsIn
        const [container, scopeRef] = useTokenScope()
        const [internal, setInternal] = useState<DropdownValue>(defaultValue ?? (multiple ? [] : null))
        const current = value === undefined ? internal : value
        const filled = multiple ? Array.isArray(current) && current.length > 0 : current != null
        const labelOf = useMemo(() => {
            const map = new Map(options.map((o) => [o.value, o.label]))
            return (v: string) => map.get(v) ?? v
        }, [options])
        const icons = dropdownIconSize[size]
        const rowSize: MenuItemSize = size === "xl" ? "lg" : size
        const menuGeneric = generic || genericMenu
        // Under or over the trigger (the default) or beside it: the two differ in where the popup may go and how tall
        // its list may be — see COLLISION_STACKED and LIST_CAP.
        const stacked = popupSide === "top" || popupSide === "bottom"
        const host = useMemo<MenuItemHost>(
            () => ({size: rowSize, type: multiple ? "checkbox" : type, generic: menuGeneric, Item: searchable ? ComboboxHostItem : SelectHostItem}),
            [rowSize, multiple, type, menuGeneric, searchable],
        )

        const setValue = (next: DropdownValue) => {
            if (value === undefined) setInternal(next)
            onValueChange?.(next)
        }
        const display = (selected: DropdownValue): ReactNode => {
            if (multiple) {
                const list = Array.isArray(selected) ? selected : []
                return list.length ? formatMultiple(list.length, list) : placeholder
            }
            return selected == null ? placeholder : labelOf(String(selected))
        }
        const triggerRef = (el: HTMLButtonElement | null) => {
            scopeRef(el)
            if (typeof ref === "function") ref(el)
            else if (ref) ref.current = el
        }

        const engine: EngineProps = {
            size: rowSize,
            generic: menuGeneric,
            options,
            popupHeader,
            multiple,
            value: current,
            setValue,
            labelOf,
            display,
            host,
            open,
            defaultOpen,
            onOpenChange,
            disabled,
            required,
            name,
            container,
            attachTrigger: triggerRef,
            triggerClassName: cn(dropdownTriggerStyles({size, generic}), className, triggerProps?.className),
            triggerProps,
            filled,
            leading: LeadingIcon ? <LeadingIcon size={icons.leading} weight={iconWeight} className={cn("shrink-0 text-text-secondary", iconClassName)} aria-hidden /> : null,
            caret: (
                <CaretDownIcon
                    size={icons.caret}
                    weight="light"
                    className="shrink-0 text-text-secondary transition-transform duration-300 group-data-popup-open:rotate-180"
                    aria-hidden
                />
            ),
            // Under/over the trigger the popup is AT LEAST the trigger's width and grows to its longest option — a narrow
            // trigger ("All Inboxes") must never cut its options off (Tej, 2026-12-03: an address list clipped at the
            // trigger's width). Beside the trigger, the surface's own width. Either way it never outgrows the viewport:
            // Base UI's --available-width / --available-height cap it and the list scrolls. Under or over the trigger
            // the list has its own cap too (LIST_CAP), so a long list is a short scroller, not a wall.
            // The popup is a dialog: name it after whatever names the control itself.
            popupLabel: [typeof label === 'string' ? label : undefined, ariaLabel, typeof placeholder === 'string' ? placeholder : undefined].find(Boolean) ?? 'Options',
            popupClassName: cn(menuSurfaceStyles({size: rowSize, generic: menuGeneric}), menuPopupMotion, "max-h-(--available-height) outline-none", stacked && "w-max min-w-(--anchor-width) max-w-(--available-width)", menuClassName),
            listClassName: cn(LIST_CLASS, stacked && LIST_CAP[rowSize]),
            collision: stacked ? COLLISION_STACKED : COLLISION_BESIDE,
            side: popupSide,
            align: popupAlign,
            searchPlaceholder,
            emptyMessage,
        }

        const isInvalid = Boolean(error) || Boolean(invalid)

        return (
            <Field.Root disabled={disabled} invalid={isInvalid} name={name} className={cn("group flex w-full flex-col gap-xs data-disabled:opacity-40 data-disabled:pointer-events-none", fieldClassName)}>
                {label != null && (
                    <Field.Label className="flex items-center gap-2xs header-md-medium text-text-tertiary data-invalid:text-status-error">
                        {isInvalid && <WarningCircleIcon size={14} weight="regular" aria-hidden />}
                        {label}
                        {required && <RequiredMark />}
                        {tooltip != null && (
                            <Tooltip content={tooltip} side="bottom" openOnClick>
                                <span tabIndex={0} role="img" aria-label="More information" className="inline-flex cursor-help rounded-xs outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary-action">
                                    <InfoIcon size={14} weight="regular" />
                                </span>
                            </Tooltip>
                        )}
                    </Field.Label>
                )}
                {searchable ? <DropdownCombobox {...engine} /> : <DropdownSelect {...engine} />}
                {error != null ? (
                    <Field.Error match className="body-sm-medium text-status-error">
                        {error}
                    </Field.Error>
                ) : (
                    helper != null && <Field.Description className="body-sm-medium text-text-tertiary">{helper}</Field.Description>
                )}
            </Field.Root>
        )
    },
)
Dropdown.displayName = "Dropdown"
