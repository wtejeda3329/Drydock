import {type ComponentProps, createContext, forwardRef, useContext, useMemo} from 'react'
import {Toolbar as BaseToolbar} from '@base-ui/react/toolbar'
import {cn} from '../../../lib/cn'
import {Button, type ButtonProps, type ButtonSize} from '../Button/Button'
import {IconButton, type IconButtonProps} from '../IconButton/IconButton'
import {TooltipProvider} from '../Tooltip/Tooltip'

/**
 * Toolbar — a floating tray of ACTIONS: zoom in / out / fit beside a map, bold /
 * italic over an editor, the controls of a canvas. Horizontal or vertical.
 *
 * Not a `ToolTabBar`: tabs pick one of several and keep it selected; a toolbar's
 * buttons each do something once. The tray is ToolTabBar's (Figma ToolTabBar:
 * the inverted 10 % primary fill, a pill, Mist Shadow md), so the two read as
 * one family when they sit side by side (Tej, 2026-10-28; first for CombJelly
 * Fleet's map controls).
 *
 * Built on Base UI Toolbar: the toolbar is one Tab stop, arrow keys move along
 * it (← / → horizontal, ↑ / ↓ vertical; Home / End jump to the ends), and a
 * disabled item stays focusable so a keyboard user still finds it (announced
 * as disabled, styled through `data-disabled`).
 *
 * Items: `ToolbarIconButton` (an `IconButton`; its `aria-label` is its tooltip)
 * and `ToolbarButton` (a labelled `Button`), both tertiary and round by default,
 * sized by the toolbar and generic when it is (`generic`: a neutral tray and
 * neutral ink instead of the brand tint); `ToolbarSeparator` (a rule across the toolbar's
 * direction) and `ToolbarGroup`.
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

export type ToolbarProps = Omit<ComponentProps<"div">, "dir" | "aria-label"> & {
    /** Names the toolbar for screen readers ("Map Zoom", "Text Formatting"). Required: it has no visible title. */
    "aria-label": string
    /** `vertical` stacks the items and moves focus with ↑ / ↓. Default `horizontal`. */
    orientation?: Orientation
    /** Sizes every button (Button sizes); `sm` and `xs` also tighten the tray. Default `sm`. */
    size?: ButtonSize
    /** Mist Shadow md, for a toolbar floating over content. Default true. */
    elevated?: boolean
    /**
     * Neutral instead of brand-tinted: the tray on `surface-elevation-1` with a
     * `stroke-neutral-subtle` edge (the generic Menu's surface) and every item
     * a `generic` button (neutral ink). For a product whose chrome is neutral,
     * such as a map's controls (CombJelly Fleet). Default false.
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

export type ToolbarIconButtonProps = IconButtonProps

/**
 * An `IconButton` as a toolbar item. Tertiary and round unless told otherwise;
 * its tooltip sits beside a vertical toolbar (so it never covers the next
 * button) and under a horizontal one.
 */
export const ToolbarIconButton = forwardRef<HTMLButtonElement, ToolbarIconButtonProps>(
    ({size, hierarchy = "tertiary", circle = true, generic, tooltipSide, disabled, ...props}, ref) => {
        const toolbar = useContext(ToolbarContext)
        return (
            <BaseToolbar.Button
                ref={ref}
                disabled={disabled}
                render={(item) => (
                    <IconButton
                        hierarchy={hierarchy}
                        size={size ?? toolbar.size}
                        circle={circle}
                        generic={generic ?? toolbar.generic}
                        tooltipSide={tooltipSide ?? (toolbar.orientation === "vertical" ? "right" : "bottom")}
                        {...props}
                        {...item}
                    />
                )}
            />
        )
    },
)
ToolbarIconButton.displayName = "ToolbarIconButton"

export type ToolbarButtonProps = ButtonProps

/** A labelled `Button` as a toolbar item. Tertiary and pill-shaped unless told otherwise. */
export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
    ({size, hierarchy = "tertiary", pill = true, generic, disabled, ...props}, ref) => {
        const toolbar = useContext(ToolbarContext)
        return (
            <BaseToolbar.Button
                ref={ref}
                disabled={disabled}
                render={(item) => (
                    <Button hierarchy={hierarchy} size={size ?? toolbar.size} pill={pill} generic={generic ?? toolbar.generic} {...props} {...item} />
                )}
            />
        )
    },
)
ToolbarButton.displayName = "ToolbarButton"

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
