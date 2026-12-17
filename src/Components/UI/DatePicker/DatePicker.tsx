import {forwardRef, type KeyboardEvent, type ReactNode, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore} from "react"
import {Popover} from '@base-ui/react/popover'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {CalendarDotsIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon, InfoIcon, WarningCircleIcon, XIcon} from '@phosphor-icons/react'
import {cva} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {controlHeight, controlWidth, type ControlSize} from '../../../lib/controlSize'
import {useTokenScope} from '../../../lib/tokenScope'
import {IconButton} from '../IconButton/IconButton'
import {RequiredMark} from '../TextField/RequiredMark'
import {Tooltip} from '../Tooltip/Tooltip'
import {dropdownIconSize, dropdownTriggerStyles, type DropdownSize} from '../Selections/Dropdown'
import {MENU_SIDE_OFFSET, menuPopupMotion, menuSurfaceStyles} from '../Selections/Menu'

/**
 * DatePicker — one day, picked from a month grid. Promoted from Dock, where it
 * was built beside Drydock Dropdowns in the task dialog (Tej, 2026-09-19; into
 * Drydock 2026-11-06).
 *
 * The trigger IS a Dropdown trigger (`dropdownTriggerStyles`, the same sizes on
 * the control scale, label, helper and error), so a date sits in a form row
 * level with the dropdowns beside it: one row, one size. Open, it shows the
 * Menu surface holding a month: previous / next month as tertiary circle
 * IconButtons and a grid of days.
 *
 * Base UI has no calendar. The popup is Base UI **Popover** (a `dialog`, focus
 * trapped, Escape closes, focus returns to the trigger); the grid implements
 * the WAI-ARIA APG date picker dialog pattern itself: a `grid` of `gridcell`s
 * with one tab stop, ← → a day, ↑ ↓ a week, Home / End the week's ends,
 * PageUp / PageDown a month, Shift + PageUp / PageDown a year, Enter / Space
 * picks and closes. Moving past the month turns the page.
 *
 * Values are `YYYY-MM-DD` strings in local time — what a form posts and an API
 * stores — never `Date`s, so a value can't drift across a time zone.
 */

/** `YYYY-MM-DD` in local time. */
export function toDateKey(date: Date): string {
    const month = `${date.getMonth() + 1}`.padStart(2, "0")
    const day = `${date.getDate()}`.padStart(2, "0")
    return `${date.getFullYear()}-${month}-${day}`
}

const noSubscribe = () => () => {}
/**
 * Today's key, read in the browser only. A server render has none (null) and the browser fills it in as the page
 * hydrates: Next.js's prerender refuses a clock read in a component (2026-12-18, create-next-app 16.5's Cache
 * Components failed `next build` on a page with a DatePicker), and a server's "today" can differ from the visitor's.
 */
const useTodayKey = () => useSyncExternalStore(noSubscribe, () => toDateKey(new Date()), () => null)
// The month a server render lays out when nothing is picked: the popup is closed there, so nobody sees it.
const SERVER_MONTH = new Date(2000, 0, 1)

/** A `YYYY-MM-DD` key as a local Date, or null. */
export function fromDateKey(key: string | null | undefined): Date | null {
    if (key == null || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return null
    const [year, month, day] = key.split("-").map(Number) as [number, number, number]
    return new Date(year, month - 1, day)
}

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
/** Same day in another month, clamped to that month's last day (31 Jan + 1 month = 28/29 Feb). */
const addMonths = (date: Date, months: number) => {
    const last = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate()
    return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), last))
}
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

/** Six weeks starting on `weekStartsOn`, padded from the neighbouring months. */
function monthGrid(view: Date, weekStartsOn: 0 | 1): Date[][] {
    const first = new Date(view.getFullYear(), view.getMonth(), 1)
    const start = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7))
    return Array.from({length: 6}, (_, week) => Array.from({length: 7}, (_, day) => addDays(start, week * 7 + day)))
}

/** Grid sizes per trigger size: the day cell on the control scale, its type, the popup's padding, the arrows. */
const gridScale: Record<DropdownSize, {cell: ControlSize; text: string; head: string; pad: string; arrow: "xs" | "sm"}> = {
    sm: {cell: "xs", text: "body-sm", head: "body-sm-medium", pad: "px-sm", arrow: "xs"},
    md: {cell: "xs", text: "body-sm", head: "body-sm-medium", pad: "px-sm", arrow: "xs"},
    lg: {cell: "sm", text: "body-md", head: "body-md-medium", pad: "px-md", arrow: "sm"},
    xl: {cell: "sm", text: "body-lg", head: "body-lg-medium", pad: "px-md", arrow: "sm"},
    display: {cell: "md", text: "body-lg", head: "header-xl-medium", pad: "px-lg", arrow: "sm"},
}

/**
 * The clear ×, laid over the trigger where its spacer sits: the trigger's right padding + the caret + the gap
 * (Dropdown: `px-md` and `gap-2xs`, Display `px-xl` and `gap-xs`; carets 18 / 18 / 20 / 20 / 28). The spacer is
 * the × glyph's width.
 */
const clearSlot: Record<DropdownSize, {right: string; spacer: string}> = {
    sm: {right: "right-[calc(var(--dd-space-md)+18px+var(--dd-space-2xs))]", spacer: "w-[18px]"},
    md: {right: "right-[calc(var(--dd-space-md)+18px+var(--dd-space-2xs))]", spacer: "w-[18px]"},
    lg: {right: "right-[calc(var(--dd-space-md)+20px+var(--dd-space-2xs))]", spacer: "w-[20px]"},
    xl: {right: "right-[calc(var(--dd-space-md)+20px+var(--dd-space-2xs))]", spacer: "w-[20px]"},
    display: {right: "right-[calc(var(--dd-space-xl)+28px+var(--dd-space-xs))]", spacer: "w-[28px]"},
}

/**
 * The month arrows stay focusable when disabled (Button's `focusableWhenDisabled`: `aria-disabled` + `data-disabled`
 * instead of the native attribute, the same 40 % look). An arrow turns disabled at `min` / `max` while it has focus, and
 * a natively disabled button drops it: focus fell out of the open popup to the page.
 */

export const datePickerDayStyles = cva(
    [
        "flex items-center justify-center rounded-pill cursor-pointer select-none outline-none transition-[background-color,color,border-color] duration-300",
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-ink",
        "disabled:cursor-default disabled:opacity-40",
        // Pressed (src/styles/base.css): a day only deepens, one rung past hover; the grid never moves.
        "pressable pressed:duration-100",
    ],
    {
        variants: {
            selected: {true: "", false: "text-text-primary"},
            outside: {true: "", false: ""},
            today: {true: "border", false: ""},
            generic: {true: "", false: ""},
        },
        compoundVariants: [
            {selected: true, generic: false, className: "bg-primary-action text-text-on-primary"},
            {selected: true, generic: true, className: "bg-text-primary text-surface-elevation-0"},
            {selected: false, generic: false, className: "enabled:hover:bg-surface-transparent-primary-action-10 enabled:pressed:bg-surface-transparent-primary-action-25"},
            {selected: false, generic: true, className: "enabled:hover:bg-surface-transparent-primary-10-inverted enabled:pressed:bg-surface-transparent-primary-25-inverted"},
            // ★ `text-disabled` on purpose (Tej, 2026-11-06): the neighbouring months recede. It fails axe contrast, and Tej
            // ruled that acceptable here; the stories exclude these cells (`data-outside`) from the contrast rule only.
            {selected: false, outside: true, className: "text-text-disabled"},
            {selected: false, today: true, generic: false, className: "border-stroke-primary"},
            {selected: false, today: true, generic: true, className: "border-stroke-neutral-primary"},
            {selected: true, today: true, className: "border-transparent"},
        ],
        defaultVariants: {selected: false, outside: false, today: false, generic: false},
    },
)

export type DatePickerProps = {
    /** A Dropdown size on the control scale. Match the controls in the same row. Default `lg`. */
    size?: DropdownSize
    /** `YYYY-MM-DD`, or null for no date. */
    value?: string | null
    defaultValue?: string | null
    onValueChange?: (value: string | null) => void
    /** Shown while there is no date. */
    placeholder?: ReactNode
    /** Label above the trigger. */
    label?: ReactNode
    /** Info icon beside the label that shows this in a tooltip. */
    tooltip?: ReactNode
    /** Helper text under the trigger. */
    helper?: ReactNode
    /** Error message under the trigger; puts the field in its error state and replaces `helper`. */
    error?: ReactNode
    /** Error state without a message. */
    invalid?: boolean
    /** Marks the label, and a form won't submit without a date (focus goes to the trigger). */
    required?: boolean
    /** Can't be opened, and posts nothing with a form. */
    disabled?: boolean
    /** Show a × that clears the date once there is one. Default true. */
    clearable?: boolean
    /** Earliest and latest pickable days, `YYYY-MM-DD`. */
    min?: string
    max?: string
    /** First day of the week: 1 Monday (default) or 0 Sunday. */
    weekStartsOn?: 0 | 1
    /** BCP 47 locale for the trigger, month and day names. Default: the browser's. */
    locale?: string
    /** How the trigger shows the date. Default: "Oct 16, 2026". */
    format?: (date: Date) => string
    /** Neutral trigger and popup instead of brand-tinted. */
    generic?: boolean
    /** Leading icon. Default CalendarDots; `null` for none. */
    icon?: Icon | null
    iconWeight?: IconWeight
    /** Posts the value with a form under this name. */
    name?: string
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** Names the trigger when there is no visible `label`. */
    "aria-label"?: string
    /** On the trigger. */
    className?: string
    /** On the field (label + trigger + helper). */
    fieldClassName?: string
    /** On the popup surface. */
    popupClassName?: string
}

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
    (
        {
            size = "lg",
            value,
            defaultValue = null,
            onValueChange,
            placeholder = "No date",
            label,
            tooltip,
            helper,
            error,
            invalid,
            required,
            disabled,
            clearable = true,
            min,
            max,
            weekStartsOn = 1,
            locale,
            format,
            generic = false,
            icon: LeadingIcon = CalendarDotsIcon,
            iconWeight = "light",
            name,
            open: openProp,
            defaultOpen = false,
            onOpenChange,
            "aria-label": ariaLabel,
            className,
            fieldClassName,
            popupClassName,
        },
        ref,
    ) => {
        const id = useId()
        const labelId = `${id}-label`
        const valueId = `${id}-value`
        const helperId = `${id}-helper`
        const headingId = `${id}-month`
        const [container, scopeRef] = useTokenScope()
        const triggerEl = useRef<HTMLButtonElement | null>(null)

        const [internal, setInternal] = useState<string | null>(defaultValue)
        const current = value === undefined ? internal : value
        const selected = fromDateKey(current)
        const setValue = (next: string | null) => {
            if (value === undefined) setInternal(next)
            onValueChange?.(next)
        }

        const [openInternal, setOpenInternal] = useState(defaultOpen)
        const open = openProp ?? openInternal
        const minDate = fromDateKey(min)
        const maxDate = fromDateKey(max)
        const clamp = (date: Date) => (minDate && date < minDate ? minDate : maxDate && date > maxDate ? maxDate : date)
        const outOfRange = (date: Date) => Boolean((minDate && date < minDate) || (maxDate && date > maxDate))

        // The focused day: where the grid's one tab stop sits, and which month is showing. Until somebody moves it, the
        // picked day, or else today.
        const todayKey = useTodayKey()
        const [focusedState, setFocused] = useState<Date | null>(() => (selected ? clamp(selected) : null))
        const focused = focusedState ?? clamp(fromDateKey(todayKey) ?? SERVER_MONTH)
        const gridRef = useRef<HTMLTableElement | null>(null)
        const setOpen = (next: boolean) => {
            if (next) setFocused(clamp(selected ?? new Date()))
            if (openProp === undefined) setOpenInternal(next)
            onOpenChange?.(next)
        }

        const weeks = useMemo(() => monthGrid(focused, weekStartsOn), [focused, weekStartsOn])
        const weekdays = useMemo(
            () =>
                weeks[0]!.map((d) => ({
                    short: d.toLocaleDateString(locale, {weekday: "narrow"}),
                    long: d.toLocaleDateString(locale, {weekday: "long"}),
                })),
            [weeks, locale],
        )
        const monthLabel = focused.toLocaleDateString(locale, {month: "long", year: "numeric"})
        const shown = selected === null ? placeholder : format ? format(selected) : selected.toLocaleDateString(locale, {month: "short", day: "numeric", year: "numeric"})
        const scale = gridScale[size]
        const icons = dropdownIconSize[size]
        const isInvalid = Boolean(error) || Boolean(invalid)
        const filled = selected !== null

        // A key moves the tab stop; once the grid has re-rendered (a new month, maybe), focus follows it. Cells are
        // keyed by position, so turning the page reuses them and focus never falls out of the dialog in between.
        const focusAfterRender = useRef(false)
        const focusedKey = toDateKey(focused)
        useEffect(() => {
            if (!focusAfterRender.current) return
            focusAfterRender.current = false
            gridRef.current?.querySelector<HTMLButtonElement>(`[data-key="${focusedKey}"]`)?.focus()
        }, [focusedKey])
        const moveTo = (next: Date) => {
            const target = clamp(next)
            // A key that can't move (Home on the week's first day, an arrow at `min`) changes nothing, so no render
            // would clear the flag: left set, it pulled focus into the grid on the next month-arrow click.
            if (toDateKey(target) === focusedKey) return
            focusAfterRender.current = true
            setFocused(target)
        }
        const onGridKeyDown = (event: KeyboardEvent) => {
            const dayOfWeek = (focused.getDay() - weekStartsOn + 7) % 7
            const moves: Record<string, () => Date> = {
                ArrowLeft: () => addDays(focused, -1),
                ArrowRight: () => addDays(focused, 1),
                ArrowUp: () => addDays(focused, -7),
                ArrowDown: () => addDays(focused, 7),
                Home: () => addDays(focused, -dayOfWeek),
                End: () => addDays(focused, 6 - dayOfWeek),
                PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
                PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
            }
            const move = moves[event.key]
            if (!move) return
            event.preventDefault()
            moveTo(move())
        }
        const pick = (day: Date) => {
            setValue(toDateKey(day))
            setOpen(false)
        }
        const prevMonth = addMonths(focused, -1)
        const nextMonth = addMonths(focused, 1)
        const prevDisabled = Boolean(minDate && new Date(focused.getFullYear(), focused.getMonth(), 0) < minDate)
        const nextDisabled = Boolean(maxDate && new Date(focused.getFullYear(), focused.getMonth() + 1, 1) > maxDate)

        const attachTrigger = (el: HTMLButtonElement | null) => {
            triggerEl.current = el
            scopeRef(el)
            if (typeof ref === "function") ref(el)
            else if (ref) ref.current = el
        }

        return (
            <div
                data-invalid={isInvalid || undefined}
                data-disabled={disabled || undefined}
                className={cn("group flex w-full flex-col gap-xs data-disabled:opacity-40 data-disabled:pointer-events-none", fieldClassName)}
            >
                {label != null && (
                    // Clicking the label focuses the trigger, as a Dropdown's does.
                    <span id={labelId} onClick={() => triggerEl.current?.focus()} className="flex items-center gap-2xs header-md-medium text-text-tertiary group-data-invalid:text-status-error">
                        {isInvalid && <WarningCircleIcon size={14} weight="regular" aria-hidden />}
                        {label}
                        {required && <RequiredMark />}
                        {tooltip != null && (
                            <Tooltip content={tooltip} side="bottom" openOnClick>
                                <span tabIndex={0} role="img" aria-label="More information" className="inline-flex cursor-help rounded-xs outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary-ink">
                                    <InfoIcon size={14} weight="regular" />
                                </span>
                            </Tooltip>
                        )}
                    </span>
                )}
                <Popover.Root open={open} onOpenChange={setOpen}>
                    {/* The × is a sibling laid over the trigger, never inside it: a button can't hold a button. */}
                    <div className="relative">
                        <Popover.Trigger
                            ref={attachTrigger}
                            disabled={disabled}
                            data-filled={filled || undefined}
                            aria-label={label == null ? ariaLabel : undefined}
                            aria-labelledby={label != null ? `${labelId} ${valueId}` : undefined}
                            aria-describedby={error != null || helper != null ? helperId : undefined}
                            aria-invalid={isInvalid || undefined}
                            className={cn(dropdownTriggerStyles({size, generic}), className)}
                        >
                            {LeadingIcon && <LeadingIcon size={icons.leading} weight={iconWeight} className="shrink-0 text-text-secondary" aria-hidden />}
                            <span id={valueId} className="min-w-0 flex-1 truncate">
                                {shown}
                            </span>
                            {/* Room for the × laid over the trigger. */}
                            {filled && clearable && !disabled && <span aria-hidden className={cn("shrink-0", clearSlot[size].spacer)} />}
                            <CaretDownIcon size={icons.caret} weight="light" aria-hidden className="shrink-0 text-text-secondary transition-transform duration-300 group-data-popup-open:rotate-180" />
                        </Popover.Trigger>
                        {(name != null || required) && (
                            // What the form posts and validates. Not `type="hidden"`, which constraint validation skips (a
                            // required picker submitted empty) and `disabled` didn't reach (a disabled one still posted):
                            // a visually hidden text input, out of the tab order and the accessibility tree, that hands
                            // focus to the trigger when the form points at it (Base UI Select's own hidden input).
                            <input
                                name={name}
                                value={current ?? ""}
                                onChange={() => {}}
                                required={required}
                                disabled={disabled}
                                tabIndex={-1}
                                aria-hidden
                                onFocus={() => triggerEl.current?.focus()}
                                className="sr-only"
                            />
                        )}
                        {filled && clearable && !disabled && (
                            <span className={cn("pointer-events-none absolute inset-y-0 flex items-center", clearSlot[size].right)}>
                                <Tooltip content="Clear Date" side="bottom">
                                    <button
                                        type="button"
                                        aria-label="Clear Date"
                                        onClick={() => {
                                            setValue(null)
                                            triggerEl.current?.focus()
                                        }}
                                        className={cn(
                                            "pointer-events-auto -m-2xs flex cursor-pointer items-center justify-center rounded-pill p-2xs text-text-tertiary transition-[background-color,color] duration-300 hover:text-text-primary pressable pressed:duration-100 pressed:text-text-primary",
                                            // ⚠️ A thumb needs 44 and the × is 26 to 36 across, so on a touch screen its target is a 44 square
                                            // centred on it. Never under a mouse: there it would take clicks meant for the caret beside it.
                                            "relative pointer-coarse:before:absolute pointer-coarse:before:top-1/2 pointer-coarse:before:left-1/2 pointer-coarse:before:size-11 pointer-coarse:before:-translate-1/2 pointer-coarse:before:content-['']",
                                            generic ? "hover:bg-surface-transparent-primary-10-inverted pressed:bg-surface-transparent-primary-25-inverted" : "hover:bg-surface-transparent-primary-action-10 pressed:bg-surface-transparent-primary-action-25",
                                            "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
                                        )}
                                    >
                                        <XIcon size={icons.caret} weight="light" aria-hidden />
                                    </button>
                                </Tooltip>
                            </span>
                        )}
                    </div>
                    <Popover.Portal container={container}>
                        <Popover.Positioner side="bottom" align="start" sideOffset={MENU_SIDE_OFFSET} collisionPadding={8} className="z-50 outline-none">
                            <Popover.Popup
                                aria-labelledby={headingId}
                                initialFocus={() => gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]') ?? true}
                                className={cn(menuSurfaceStyles({size: size === "xl" ? "lg" : size, generic}), menuPopupMotion, "w-max gap-density-sm outline-none", scale.pad, popupClassName)}
                            >
                                <div className="flex items-center justify-between gap-xs">
                                    <IconButton
                                        size={scale.arrow}
                                        circle
                                        hierarchy="tertiary"
                                        generic={generic}
                                        icon={CaretLeftIcon}
                                        aria-label="Previous Month"
                                        disabled={prevDisabled}
                                        focusableWhenDisabled
                                        onClick={() => setFocused(clamp(prevMonth))}
                                    />
                                    <div id={headingId} aria-live="polite" className={cn(scale.head, "text-text-primary")}>
                                        {monthLabel}
                                    </div>
                                    <IconButton
                                        size={scale.arrow}
                                        circle
                                        hierarchy="tertiary"
                                        generic={generic}
                                        icon={CaretRightIcon}
                                        aria-label="Next Month"
                                        disabled={nextDisabled}
                                        focusableWhenDisabled
                                        onClick={() => setFocused(clamp(nextMonth))}
                                    />
                                </div>
                                <table ref={gridRef} role="grid" aria-labelledby={headingId} onKeyDown={onGridKeyDown} className="border-separate border-spacing-[2px]">
                                    <thead>
                                        <tr>
                                            {weekdays.map((d) => (
                                                <th key={d.long} scope="col" abbr={d.long} className="py-density-3xs text-center body-xs text-text-tertiary">
                                                    {d.short}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {weeks.map((week, row) => (
                                            <tr key={row}>
                                                {week.map((day, column) => {
                                                    const key = toDateKey(day)
                                                    const isSelected = key === current
                                                    const isFocused = key === focusedKey
                                                    const outside = !sameMonth(day, focused)
                                                    return (
                                                        <td key={column} role="gridcell" aria-selected={isSelected} className="p-0">
                                                            <button
                                                                type="button"
                                                                data-key={key}
                                                                data-outside={outside || undefined}
                                                                tabIndex={isFocused ? 0 : -1}
                                                                disabled={outOfRange(day)}
                                                                aria-label={day.toLocaleDateString(locale, {dateStyle: "full"})}
                                                                aria-current={key === todayKey ? "date" : undefined}
                                                                onClick={() => pick(day)}
                                                                // A press focuses the day before its click lands. On a neighbouring month's day that
                                                                // focus must not turn the grid: cells are keyed by position, so the click then fell
                                                                // on another date. Keys reach those days only after turning the month themselves.
                                                                onFocus={() => !isFocused && !outside && setFocused(day)}
                                                                className={cn(
                                                                    datePickerDayStyles({selected: isSelected, outside, today: key === todayKey, generic}),
                                                                    controlHeight[scale.cell],
                                                                    controlWidth[scale.cell],
                                                                    scale.text,
                                                                )}
                                                            >
                                                                {day.getDate()}
                                                            </button>
                                                        </td>
                                                    )
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </Popover.Popup>
                        </Popover.Positioner>
                    </Popover.Portal>
                </Popover.Root>
                {error != null ? (
                    <span id={helperId} className="body-sm-medium text-status-error">
                        {error}
                    </span>
                ) : (
                    helper != null && (
                        <span id={helperId} className="body-sm-medium text-text-tertiary">
                            {helper}
                        </span>
                    )
                )}
            </div>
        )
    },
)
DatePicker.displayName = "DatePicker"
