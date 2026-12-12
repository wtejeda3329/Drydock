import {type ComponentProps, type ComponentType, createContext, forwardRef, type ReactNode, type Ref, useContext, useEffect, useMemo, useState} from 'react'
import {Checkbox} from '@base-ui/react/checkbox'
import {Radio} from '@base-ui/react/radio'
import {RadioGroup} from '@base-ui/react/radio-group'
import {Toggle} from '@base-ui/react/toggle'
import {CheckIcon, CheckSquareIcon, CircleIcon, RadioButtonIcon, SquareIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * MenuItem — mirrors the Figma `MenuItem` set 1:1
 * (Size: Small · Medium · Large · Display × Type: Checkbox · Single-Select ·
 * Radio × State: Default · Hover · Disabled × Selected × Pill).
 *
 * The one selection row used everywhere: on its own (Figma's Pill variant —
 * a settings list, a filter card), inside a `MenuSurface`, inside a `Menu`
 * popup, and inside a `Dropdown`. The row's look is fixed here; *what it is*
 * comes from wherever it sits:
 *
 * - **Standalone** it is a real form control on Base UI — `checkbox` renders
 *   `Checkbox` (`role="checkbox"` + a hidden input), `radio` / `single`
 *   render `Radio` inside a `MenuItemGroup` (one of many, arrow keys move)
 *   or a `Toggle` (`aria-pressed`) when there is no group.
 * - **In a host** (`Menu`, `Dropdown`) the host hands down its own Base UI
 *   item part through `MenuItemHostContext` — `Menu.CheckboxItem`,
 *   `Menu.RadioItem`, `Menu.Item`, `Combobox.Item` — and the host owns focus,
 *   keyboard and selection. Every part reports its state through a single
 *   `data-on` attribute, which is all the styles read.
 *
 * Figma tokens: label `text-tertiary`, glyph `text-secondary`; Hover fills
 * `surface-transparent-primary-action-10`; Selected uses the same fill with
 * `text-primary` ink and swaps the Light box / circle for the Fill
 * check-square / radio (Single-Select shows a trailing Regular check
 * instead); Selected + Hover lifts the fill to `-25`; Disabled is 40 %
 * opacity. Rows are `px-md py-density-sm gap-2xs` (Display: `px-xl gap-xs`)
 * with the body medium styles lg / xl / 2xl and header lg for Display; the
 * Pill variant rounds the row, the row variant (inside menus) does not.
 */
export const menuItemStyles = cva(
    [
        "group flex w-full items-center text-left cursor-pointer select-none outline-none",
        "px-md py-density-sm gap-2xs text-text-tertiary transition-colors duration-300",
        // Pressed (src/styles/base.css): a row only deepens, one rung past its hover; it never moves.
        "pressable pressed:duration-100",
        "data-on:text-text-primary",
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-ink",
        // Inside a host (Menu, Dropdown) the arrow keys move focus row by row and the HIGHLIGHT wash already shows
        // which row has it, so the ring is a second marker — and on an edge-to-edge row it ran into the popup's
        // rounded corners and was cut off on the last row (Tej, 2026-12-01). Standalone rows keep the ring.
        "data-highlighted:focus-visible:outline-none",
        "disabled:opacity-40 disabled:pointer-events-none data-disabled:opacity-40 data-disabled:pointer-events-none",
        // ★ On a touch screen a row is never under a thumb's 44 (Tej, 2026-12-08; found in Dock, where every dropdown's
        // Small rows were 40 on his phone). A row is the whole target — rows touch, so there is no room to stretch a
        // hit area past the box as Clear Date does — so the ROW grows: a minimum, with the content centred as it
        // already is. A mouse keeps the heights it had. What grows depends on the density and the phone's type sizes:
        // at normal density only a phone's Small row is under 44; at tight, every size but Display.
        "pointer-coarse:min-h-11",
    ],
    {
        variants: {
            size: {
                sm: "body-sm-medium",
                md: "body-md-medium",
                lg: "body-lg-medium",
                display: "px-xl gap-xs header-2xl-medium",
            },
            pill: {
                true: "rounded-pill",
                false: "",
            },
            /**
             * The row that removes something. Its ink is `status-error` at rest
             * and its hover wash is `surface-error` at 25 %, matching a destructive
             * Button's tertiary hierarchy — a menu row is the same "text on a
             * wash" shape. Selected state is left alone: a destructive row is
             * an action, not a choice you sit on.
             */
            /**
             * Neutral instead of brand-tinted (Tej, 2026-10-31): a 10 % neutral wash on hover and while selected, 25 %
             * on a hovered selected row, as a generic Menu's rows. Set by the host (a generic Menu or Dropdown).
             */
            generic: {
                false: [
                    "hover:bg-surface-transparent-primary-action-10 data-highlighted:bg-surface-transparent-primary-action-10",
                    "data-on:bg-surface-transparent-primary-action-10",
                    "data-on:hover:bg-surface-transparent-primary-action-25 data-on:data-highlighted:bg-surface-transparent-primary-action-25",
                    "pressed:bg-surface-transparent-primary-action-25 data-on:pressed:bg-surface-transparent-primary-action-50",
                ],
                true: [
                    "hover:bg-surface-transparent-primary-10-inverted data-highlighted:bg-surface-transparent-primary-10-inverted",
                    "data-on:bg-surface-transparent-primary-10-inverted",
                    "data-on:hover:bg-surface-transparent-primary-25-inverted data-on:data-highlighted:bg-surface-transparent-primary-25-inverted",
                    "pressed:bg-surface-transparent-primary-25-inverted data-on:pressed:bg-surface-transparent-primary-50-inverted",
                ],
            },
            destructive: {
                true: "text-status-error! hover:bg-surface-error/25 data-highlighted:bg-surface-error/25 pressed:bg-surface-error/50",
                false: "",
            },
        },
        defaultVariants: {size: "sm", pill: true, generic: false, destructive: false},
    },
)

export type MenuItemVariantProps = VariantProps<typeof menuItemStyles>
export type MenuItemSize = NonNullable<MenuItemVariantProps["size"]>
/** Figma Type: Checkbox · Single-Select (`single`) · Radio. */
export type MenuItemType = "checkbox" | "single" | "radio"

/** Glyph sizes per size (Figma: leading box / circle 16 · 18 · 20 · 24, trailing check 18 · 20 · 22 · 28). */
export const menuItemGlyphSize: Record<MenuItemSize, {leading: number; check: number}> = {
    sm: {leading: 16, check: 18},
    md: {leading: 18, check: 20},
    lg: {leading: 20, check: 22},
    display: {leading: 24, check: 28},
}

/** Everything a host's item part needs to render one row. */
export type MenuItemHostItemProps = {
    type: MenuItemType
    value: string
    selected?: boolean
    defaultSelected?: boolean
    onSelectedChange?: (selected: boolean) => void
    onSelect?: () => void
    /** True inside a `MenuItemGroup` (one-of-many). */
    grouped?: boolean
    disabled?: boolean
    className?: string
    children: ReactNode
    ref?: Ref<HTMLElement>
    [dataAttribute: `data-${string}`]: unknown
}

export type MenuItemGroupHostProps = {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    disabled?: boolean
    className?: string
    children: ReactNode
}

/** What a host (`MenuSurface`, `Menu`, `Dropdown`) tells the items inside it. */
export type MenuItemHost = {
    size: MenuItemSize
    /** Default type for items that don't set one. */
    type?: MenuItemType
    /** The host's Base UI item part. Omitted → items render their own controls. */
    Item?: ComponentType<MenuItemHostItemProps>
    /** The host's radio-group part, used by `MenuItemGroup`. */
    Group?: ComponentType<MenuItemGroupHostProps>
    /** Neutral rows (a generic Menu or Dropdown). */
    generic?: boolean
}

export const MenuItemHostContext = createContext<MenuItemHost | null>(null)

/**
 * Set by `MenuItemGroup`: the items inside are one-of-many. `onSelects` holds each row's `onSelect` by its value, for the
 * group to fire when its value becomes that row's (Base UI's radio parts have no change callback of their own).
 */
export const MenuItemGroupContext = createContext<{type: "radio" | "single"; onSelects?: Map<string, () => void>} | null>(null)

/** For the development warning below: bundlers replace `process.env.NODE_ENV` at build time (Vite here, an app's bundler for the package). */
declare const process: {env: {NODE_ENV?: string}}

/** Set by `MenuSurface search`: items whose label fails the predicate render nothing. */
export const MenuItemFilterContext = createContext<((label: string) => boolean) | null>(null)

export type MenuItemProps = Omit<ComponentProps<"span">, "value" | "type" | "onSelect"> & {
    /** Figma Size. Defaults to the host's size, else `sm`. */
    size?: MenuItemSize
    /** Figma Type. Defaults to the group's / host's type, else `checkbox`. */
    type?: MenuItemType
    /** Figma Pill. Defaults to true standalone and false inside a host. */
    pill?: boolean
    /** The row that deletes something: `status-error` ink, `surface-error` wash. */
    destructive?: boolean
    /** Neutral row instead of brand-tinted. Defaults to the host's (a generic Menu or Dropdown). */
    generic?: boolean
    /**
     * Figma Selected (controlled). Not inside a `MenuItemGroup`: there the group's `value` / `defaultValue` says which
     * row is on, and this does nothing (a warning in development).
     */
    selected?: boolean
    /** Selected at first (uncontrolled). Not inside a `MenuItemGroup`, as `selected`. */
    defaultSelected?: boolean
    /** The row turned on or off. Not inside a `MenuItemGroup`: there the group's `onValueChange` (or the row's `onSelect`) says what is picked. */
    onSelectedChange?: (selected: boolean) => void
    /** Identity inside a group / host. Falls back to the label when it is a plain string. */
    value?: string
    /**
     * Fires when the item is picked: a plain `Menu` item, any item becoming selected, and in a `MenuItemGroup` when the
     * group's value becomes this row's (after the group's `onValueChange`).
     */
    onSelect?: () => void
    /** Plain-text label for filtering when `children` isn't a string. */
    label?: string
    disabled?: boolean
}

export const MenuItem = forwardRef<HTMLElement, MenuItemProps>(
    ({size, type, pill, destructive, generic, selected, defaultSelected, onSelectedChange, value, onSelect, label, disabled, className, children, ...props}, ref) => {
        const host = useContext(MenuItemHostContext)
        const group = useContext(MenuItemGroupContext)
        const filter = useContext(MenuItemFilterContext)
        const resolvedSize = size ?? host?.size ?? "sm"
        const resolvedType = type ?? group?.type ?? host?.type ?? "checkbox"
        const isPill = pill ?? host == null
        const text = label ?? (typeof children === "string" ? children : "")
        const identity = value ?? text

        // In a group, the group fires this row's `onSelect` when its value becomes the row's.
        const onSelects = group?.onSelects
        useEffect(() => {
            if (!onSelects || !onSelect) return
            onSelects.set(identity, onSelect)
            return () => {
                if (onSelects.get(identity) === onSelect) onSelects.delete(identity)
            }
        }, [onSelects, identity, onSelect])
        // …and its value alone says which row is on: a row's own selection there used to vanish without a word.
        const groupedSelection = group != null && (selected !== undefined || defaultSelected !== undefined)
        useEffect(() => {
            if (process.env.NODE_ENV !== "production" && groupedSelection) {
                console.warn(
                    `Drydock MenuItem "${identity}": \`selected\` and \`defaultSelected\` do nothing inside a MenuItemGroup. The group's \`value\` / \`defaultValue\` says which row is on.`,
                )
            }
        }, [groupedSelection, identity])

        if (filter && !filter(text)) return null

        const classes = cn(menuItemStyles({size: resolvedSize, pill: isPill, generic: generic ?? host?.generic ?? false, destructive}), className)
        const content = (
            <MenuItemContent type={resolvedType} size={resolvedSize}>
                {children}
            </MenuItemContent>
        )
        const select = (next: boolean) => {
            onSelectedChange?.(next)
            if (next) onSelect?.()
        }

        if (host?.Item) {
            const Item = host.Item
            return (
                <Item
                    ref={ref}
                    type={resolvedType}
                    value={identity}
                    selected={selected}
                    defaultSelected={defaultSelected}
                    onSelectedChange={onSelectedChange}
                    onSelect={onSelect}
                    grouped={group != null}
                    disabled={disabled}
                    className={classes}
                    {...props}
                >
                    {content}
                </Item>
            )
        }

        if (resolvedType === "checkbox") {
            return (
                <Checkbox.Root
                    ref={ref as Ref<HTMLSpanElement>}
                    checked={selected}
                    defaultChecked={defaultSelected}
                    onCheckedChange={(checked) => select(checked)}
                    disabled={disabled}
                    value={identity}
                    className={classes}
                    render={(rowProps, state) => <span {...rowProps} data-on={state.checked || undefined} />}
                    {...props}
                >
                    {content}
                </Checkbox.Root>
            )
        }
        if (group) {
            return (
                <Radio.Root
                    ref={ref as Ref<HTMLSpanElement>}
                    value={identity}
                    disabled={disabled}
                    className={classes}
                    render={(rowProps, state) => <span {...rowProps} data-on={state.checked || undefined} />}
                    {...props}
                >
                    {content}
                </Radio.Root>
            )
        }
        return (
            <Toggle
                ref={ref as Ref<HTMLButtonElement>}
                pressed={selected}
                defaultPressed={defaultSelected}
                onPressedChange={(pressed) => select(pressed)}
                disabled={disabled}
                value={identity}
                className={classes}
                render={(rowProps, state) => <button {...rowProps} data-on={state.pressed || undefined} />}
                {...props}
            >
                {content}
            </Toggle>
        )
    },
)
MenuItem.displayName = "MenuItem"

/** The row's glyphs and label. Reads the row's `data-on` through `group-*`. */
export function MenuItemContent({type, size, children}: {type: MenuItemType; size: MenuItemSize; children: ReactNode}) {
    const glyph = menuItemGlyphSize[size]
    return (
        <>
            {type === "checkbox" && (
                <>
                    <SquareIcon size={glyph.leading} weight="light" className="shrink-0 text-text-secondary group-data-on:hidden" aria-hidden />
                    <CheckSquareIcon size={glyph.leading} weight="fill" className="hidden shrink-0 group-data-on:block" aria-hidden />
                </>
            )}
            {type === "radio" && (
                <>
                    <CircleIcon size={glyph.leading} weight="light" className="shrink-0 text-text-secondary group-data-on:hidden" aria-hidden />
                    <RadioButtonIcon size={glyph.leading} weight="fill" className="hidden shrink-0 group-data-on:block" aria-hidden />
                </>
            )}
            <span className="min-w-0 flex-1">{children}</span>
            {type === "single" && <CheckIcon size={glyph.check} weight="regular" className="hidden shrink-0 group-data-on:block" aria-hidden />}
        </>
    )
}

export type MenuItemGroupProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
    /** Glyph style for the items: leading radio (default) or trailing check (Figma Single-Select). */
    type?: "radio" | "single"
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    disabled?: boolean
    name?: string
}

/**
 * MenuItemGroup — one-of-many rows. Standalone it is a Base UI `RadioGroup`
 * (roving focus, arrow keys, a hidden input for forms); inside a `Menu` it
 * becomes the menu's `RadioGroup` part. Give it an `aria-label` (or
 * `aria-labelledby`) when there is no visible heading.
 *
 * Its `value` / `defaultValue` says which row is on (a row's own `selected` /
 * `defaultSelected` do nothing here); `onValueChange` fires on a pick, then the
 * picked row's own `onSelect`.
 */
export const MenuItemGroup = forwardRef<HTMLDivElement, MenuItemGroupProps>(
    ({type = "radio", value, defaultValue, onValueChange, disabled, className, children, ...props}, ref) => {
        const host = useContext(MenuItemHostContext)
        // Each row's `onSelect`, by value: fired when the group's value becomes that row's (rows register them).
        const [onSelects] = useState(() => new Map<string, () => void>())
        const context = useMemo(() => ({type, onSelects}), [type, onSelects])
        const changeValue = (next: string) => {
            onValueChange?.(next)
            onSelects.get(next)?.()
        }
        const inner = <MenuItemGroupContext.Provider value={context}>{children}</MenuItemGroupContext.Provider>
        if (host?.Group) {
            const Group = host.Group
            // The host's group (Menu.RadioGroup, …) still needs its accessible name when there is no visible heading.
            const {"aria-label": ariaLabel, "aria-labelledby": ariaLabelledby} = props
            return (
                <Group value={value} defaultValue={defaultValue} onValueChange={changeValue} disabled={disabled} className={cn("contents", className)} aria-label={ariaLabel} aria-labelledby={ariaLabelledby}>
                    {inner}
                </Group>
            )
        }
        return (
            <RadioGroup
                ref={ref}
                value={value}
                defaultValue={defaultValue}
                onValueChange={(next) => changeValue(String(next))}
                disabled={disabled}
                className={cn("flex flex-col gap-density-3xs", className)}
                {...props}
            >
                {inner}
            </RadioGroup>
        )
    },
)
MenuItemGroup.displayName = "MenuItemGroup"
