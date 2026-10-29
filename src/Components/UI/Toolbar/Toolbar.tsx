import {type ComponentProps, createContext, forwardRef, type ReactElement, type ReactNode, useContext, useMemo} from 'react'
import {Toggle} from '@base-ui/react/toggle'
import {ToggleGroup} from '@base-ui/react/toggle-group'
import {Toolbar as BaseToolbar} from '@base-ui/react/toolbar'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {cn} from '../../../lib/cn'
import {Button, type ButtonProps, type ButtonSize} from '../Button/Button'
import {IconButton} from '../IconButton/IconButton'
import {Tooltip, TooltipProvider, type TooltipSide} from '../Tooltip/Tooltip'

/**
 * Toolbar — a floating tray of tools: zoom in / out / fit beside a map, bold /
 * italic / alignment over an editor, the tools of a canvas. Horizontal or
 * vertical.
 *
 * Items, all sized by the toolbar and generic when it is:
 * - `ToolbarIconButton` / `ToolbarButton`: an action, done once (zoom in).
 * - `ToolbarToggle`: a tool that stays ON until pressed again (bold). Inside a
 *   `ToolbarToggleGroup`, one or several of a set (alignment: one; bold and
 *   italic: several).
 * - A `Menu` whose `trigger` is a `ToolbarButton` / `ToolbarIconButton`: the
 *   tool reads as active while its menu is open.
 * - `ToolbarSeparator`, `ToolbarGroup`.
 *
 * "On" is ToolTab's active look (`surface-primary-elevation-4`, `primary-contrast`
 * ink), for a pressed toggle and for a tool whose menu is open, as Dock's
 * rich-text editor shows its tools (Tej, 2026-09-19; brought into Drydock
 * 2026-10-28). `generic` swaps the tint for neutral: the tray on the generic
 * Menu's surface, neutral ink, and "on" a stronger neutral fill.
 *
 * Not a `ToolTabBar`: tabs switch between views, exactly one at a time; a
 * toolbar's tools act on something. The tray is ToolTabBar's (the inverted 10 %
 * primary fill, a pill, Mist Shadow md), so the two read as one family.
 *
 * Built on Base UI Toolbar (with Toggle / ToggleGroup): the toolbar is one Tab
 * stop, arrow keys move along it (← / → horizontal, ↑ / ↓ vertical; Home / End),
 * a disabled item stays focusable (announced as disabled, styled through
 * `data-disabled`), and a toggle announces itself as pressed.
 *
 * ⚠️ Each item hands its own props (onClick included) to Base UI's part, which
 * merges them with the toolbar's; only the look goes to the rendered Button.
 * The first version spread the toolbar's props over the item's, and dropped
 * every onClick (Fleet's zoom buttons did nothing; found 2026-10-28).
 */
type Orientation = "horizontal" | "vertical"

const ToolbarContext = createContext<{size: ButtonSize; orientation: Orientation; generic: boolean}>({
    size: "sm",
    orientation: "horizontal",
    generic: false,
})

/** The tray tightens with its buttons, as ToolTabBar's does at Xs. */
const tray: Record<ButtonSize, string> = {
    lg: "gap-xs p-xs",
    md: "gap-xs p-xs",
    sm: "gap-2xs p-2xs",
    xs: "gap-2xs p-2xs",
}
const groupGap: Record<ButtonSize, string> = {lg: "gap-xs", md: "gap-xs", sm: "gap-2xs", xs: "gap-2xs"}

/** "On": a pressed toggle, or a tool whose menu is open. Hover keeps it on. */
const on = {
    themed: "data-pressed:bg-surface-primary-elevation-4 data-pressed:text-primary-contrast data-pressed:hover:bg-surface-primary-elevation-4 data-popup-open:bg-surface-primary-elevation-4 data-popup-open:text-primary-contrast",
    generic: "data-pressed:bg-surface-transparent-primary-25-inverted! data-popup-open:bg-surface-transparent-primary-25-inverted!",
}

export type ToolbarProps = Omit<ComponentProps<"div">, "dir" | "aria-label"> & {
    /** Names the toolbar for screen readers ("Map Zoom", "Text Formatting"). Required: it has no visible title. */
    "aria-label": string
    /** `vertical` stacks the items and moves focus with ↑ / ↓. Default `horizontal`. */
    orientation?: Orientation
    /** Sizes every item (Button sizes); `sm` and `xs` also tighten the tray. Default `sm`. */
    size?: ButtonSize
    /** Mist Shadow md, for a toolbar floating over content. Default true. */
    elevated?: boolean
    /**
     * Neutral instead of brand-tinted: the tray on `surface-elevation-1` with a
     * `stroke-neutral-subtle` edge (the generic Menu's surface), every item a
     * `generic` button, and "on" a stronger neutral fill. For a product whose
     * chrome is neutral, such as a map's controls (CombJelly Fleet). Default false.
     */
    generic?: boolean
    /** Arrow keys wrap from the last item to the first. Default true (Base UI). */
    loopFocus?: boolean
    /** Disables every item. */
    disabled?: boolean
}

export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(
    ({orientation = "horizontal", size = "sm", elevated = true, generic = false, loopFocus, disabled, className, children, ...props}, ref) => {
        const context = useMemo(() => ({size, orientation, generic}), [size, orientation, generic])
        return (
            <ToolbarContext.Provider value={context}>
                <BaseToolbar.Root
                    ref={ref}
                    orientation={orientation}
                    loopFocus={loopFocus}
                    disabled={disabled}
                    className={cn(
                        "inline-flex w-max items-center rounded-pill",
                        generic ? "border border-stroke-neutral-subtle bg-surface-elevation-1" : "bg-surface-transparent-primary-action-10-inverted",
                        orientation === "vertical" && "flex-col",
                        tray[size],
                        elevated && "mist-shadow-md",
                        className,
                    )}
                    {...props}
                >
                    {/* Grouped: once one tooltip is open, the next opens at once. */}
                    <TooltipProvider>{children}</TooltipProvider>
                </BaseToolbar.Root>
            </ToolbarContext.Provider>
        )
    },
)
Toolbar.displayName = "Toolbar"

/** What a toolbar item looks like; everything else (onClick, aria-*, …) is behaviour and goes to Base UI. */
type Look = {
    size?: ButtonSize
    hierarchy?: ButtonProps["hierarchy"]
    generic?: boolean
    destructive?: boolean
    loading?: boolean
    iconWeight?: IconWeight
}

type IconLook = Look & {
    icon: Icon
    /** Names the tool; shown as its tooltip. Required: the button has no visible label. */
    "aria-label": string
    circle?: boolean
    /** Tooltip content. Defaults to `aria-label`; `false` disables the tooltip. */
    tooltip?: ReactNode | false
    /** Defaults to beside a vertical toolbar (so it never covers the next tool), under a horizontal one. */
    tooltipSide?: TooltipSide
}

type LabelLook = Look & {
    pill?: boolean
    leadingIcon?: Icon
    trailingIcon?: Icon
    children?: ReactNode
}

type ButtonBehaviour = Omit<ComponentProps<"button">, "children" | "aria-label">

function useLook({size, hierarchy = "tertiary", generic}: Look) {
    const toolbar = useContext(ToolbarContext)
    const isGeneric = generic ?? toolbar.generic
    return {
        toolbar,
        size: size ?? toolbar.size,
        hierarchy,
        generic: isGeneric,
        on: isGeneric ? on.generic : on.themed,
    }
}

/** A tooltip around an icon-only tool, outside the button so Base UI's props reach the button itself. */
function WithTooltip({tooltip, label, side, children}: {tooltip?: ReactNode | false; label: string; side: TooltipSide; children: ReactElement}) {
    if (tooltip === false) return children
    return (
        <Tooltip content={tooltip ?? label} side={side}>
            {children}
        </Tooltip>
    )
}

export type ToolbarIconButtonProps = ButtonBehaviour & IconLook

/** An icon-only action. Tertiary and round unless told otherwise; its `aria-label` is its tooltip. */
export const ToolbarIconButton = forwardRef<HTMLButtonElement, ToolbarIconButtonProps>(
    ({icon, iconWeight, size, hierarchy, generic, destructive, loading, circle = true, tooltip, tooltipSide, className, ...behaviour}, ref) => {
        const look = useLook({size, hierarchy, generic})
        const side = tooltipSide ?? (look.toolbar.orientation === "vertical" ? "right" : "bottom")
        return (
            <WithTooltip tooltip={tooltip} label={behaviour["aria-label"]} side={side}>
                <BaseToolbar.Button
                    ref={ref}
                    {...behaviour}
                    render={
                        <IconButton
                            icon={icon}
                            aria-label={behaviour["aria-label"]}
                            iconWeight={iconWeight}
                            size={look.size}
                            hierarchy={look.hierarchy}
                            generic={look.generic}
                            destructive={destructive}
                            loading={loading}
                            circle={circle}
                            tooltip={false}
                            className={cn(look.on, className)}
                        />
                    }
                />
            </WithTooltip>
        )
    },
)
ToolbarIconButton.displayName = "ToolbarIconButton"

export type ToolbarButtonProps = ButtonBehaviour & LabelLook

/** A labelled action. Tertiary and pill-shaped unless told otherwise. */
export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
    ({size, hierarchy, generic, destructive, loading, iconWeight, pill = true, leadingIcon, trailingIcon, children, className, ...behaviour}, ref) => {
        const look = useLook({size, hierarchy, generic})
        return (
            <BaseToolbar.Button
                ref={ref}
                {...behaviour}
                render={
                    <Button
                        size={look.size}
                        hierarchy={look.hierarchy}
                        generic={look.generic}
                        destructive={destructive}
                        loading={loading}
                        iconWeight={iconWeight}
                        pill={pill}
                        leadingIcon={leadingIcon}
                        trailingIcon={trailingIcon}
                        className={cn(look.on, className)}
                    >
                        {children}
                    </Button>
                }
            />
        )
    },
)
ToolbarButton.displayName = "ToolbarButton"

export type ToolbarToggleProps = Omit<ButtonBehaviour, "value" | "defaultValue" | "onChange"> &
    Look & {
        /** An icon-only toggle (with `aria-label`), or pass `children` for a labelled one. */
        icon?: Icon
        "aria-label"?: string
        children?: ReactNode
        /** Controlled pressed state. */
        pressed?: boolean
        defaultPressed?: boolean
        onPressedChange?: (pressed: boolean) => void
        /** Inside a `ToolbarToggleGroup`: the value this toggle stands for. */
        value?: string
        circle?: boolean
        tooltip?: ReactNode | false
        tooltipSide?: TooltipSide
    }

/**
 * A tool that stays on until pressed again (bold, a grid overlay). Announced as
 * a pressed / not-pressed button. Shows ToolTab's active look while on.
 */
export const ToolbarToggle = forwardRef<HTMLButtonElement, ToolbarToggleProps>(
    (
        {icon, children, size, hierarchy, generic, destructive, iconWeight, pressed, defaultPressed, onPressedChange, value, circle = true, tooltip, tooltipSide, className, ...behaviour},
        ref,
    ) => {
        const look = useLook({size, hierarchy, generic})
        const label = behaviour["aria-label"]
        const iconOnly = icon != null && children == null
        const side = tooltipSide ?? (look.toolbar.orientation === "vertical" ? "right" : "bottom")
        const button = iconOnly ? (
            <IconButton
                icon={icon}
                aria-label={label ?? ""}
                iconWeight={iconWeight}
                size={look.size}
                hierarchy={look.hierarchy}
                generic={look.generic}
                destructive={destructive}
                circle={circle}
                tooltip={false}
                className={cn(look.on, className)}
            />
        ) : (
            <Button
                size={look.size}
                hierarchy={look.hierarchy}
                generic={look.generic}
                destructive={destructive}
                iconWeight={iconWeight}
                pill
                leadingIcon={icon}
                className={cn(look.on, className)}
            >
                {children}
            </Button>
        )
        const item = (
            <BaseToolbar.Button
                ref={ref}
                {...behaviour}
                render={<Toggle pressed={pressed} defaultPressed={defaultPressed} onPressedChange={onPressedChange} value={value} render={button} />}
            />
        )
        return iconOnly ? (
            <WithTooltip tooltip={tooltip} label={label ?? ""} side={side}>
                {item}
            </WithTooltip>
        ) : (
            item
        )
    },
)
ToolbarToggle.displayName = "ToolbarToggle"

export type ToolbarToggleGroupProps = Omit<ComponentProps<"div">, "dir" | "defaultValue" | "onChange"> & {
    /** `single`: one of the set at a time, like alignment; `multiple` (default): any, like bold and italic. */
    selection?: "single" | "multiple"
    /** Controlled values of the pressed toggles (always a `string[]`, as FilterRow). */
    value?: string[]
    defaultValue?: string[]
    onValueChange?: (value: string[]) => void
    disabled?: boolean
}

/** `ToolbarToggle`s that share one selection. Give each toggle a `value`. */
export const ToolbarToggleGroup = forwardRef<HTMLDivElement, ToolbarToggleGroupProps>(
    ({selection = "multiple", value, defaultValue, onValueChange, disabled, className, ...props}, ref) => {
        const toolbar = useContext(ToolbarContext)
        return (
            <ToggleGroup
                ref={ref}
                multiple={selection === "multiple"}
                value={value}
                defaultValue={defaultValue}
                onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
                disabled={disabled}
                className={cn("flex items-center", toolbar.orientation === "vertical" && "flex-col", groupGap[toolbar.size], className)}
                {...props}
            />
        )
    },
)
ToolbarToggleGroup.displayName = "ToolbarToggleGroup"

export type ToolbarSeparatorProps = Omit<ComponentProps<"div">, "dir">

/** A rule between groups of items, across the toolbar's direction. */
export const ToolbarSeparator = forwardRef<HTMLDivElement, ToolbarSeparatorProps>(({className, ...props}, ref) => (
    <BaseToolbar.Separator
        ref={ref}
        className={cn(
            "shrink-0 bg-stroke-neutral-primary",
            "data-[orientation=vertical]:mx-2xs data-[orientation=vertical]:h-lg data-[orientation=vertical]:w-px",
            "data-[orientation=horizontal]:my-2xs data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-lg",
            className,
        )}
        {...props}
    />
))
ToolbarSeparator.displayName = "ToolbarSeparator"

export type ToolbarGroupProps = Omit<ComponentProps<"div">, "dir"> & {
    /** Disables the items in this group. */
    disabled?: boolean
}

/** Items that belong together inside a toolbar; laid out like the toolbar itself. */
export const ToolbarGroup = forwardRef<HTMLDivElement, ToolbarGroupProps>(({className, ...props}, ref) => {
    const toolbar = useContext(ToolbarContext)
    return (
        <BaseToolbar.Group
            ref={ref}
            className={cn("flex items-center", toolbar.orientation === "vertical" && "flex-col", groupGap[toolbar.size], className)}
            {...props}
        />
    )
})
ToolbarGroup.displayName = "ToolbarGroup"
