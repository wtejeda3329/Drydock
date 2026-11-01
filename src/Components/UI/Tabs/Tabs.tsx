import {type ComponentProps, createContext, forwardRef, useCallback, useContext, useState} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import {cn} from '../../../lib/cn'

/**
 * Shared plumbing for the Figma *Tabs* page (Tool Tab, Tool Tab Bar,
 * Segmented Control, Classic Tab, Classic Tab Bar), all built on Base UI Tabs.
 *
 * `Tabs` is the root that owns the active value and hosts `TabPanel`s. Every
 * bar renders a Base UI `Tabs.List`; when a bar is used on its own (a value
 * picker with no panels) it wraps itself in its own root, so
 * `<SegmentedControl value onValueChange>` works without `<Tabs>`.
 */
export type TabValue = string | number
export type TabSize = "lg" | "md" | "sm"
/**
 * Tool Tab and Tool Tab Bar carry one step below Small (Figma
 * `ToolTab/Horizontal` State=*, Size=XSmall, node 4881:11843, and
 * `ToolTabBar` Size=Xsmall, node 4881:11780). Classic Tab and Segmented
 * Control have no Xs in Figma, so they stay on `TabSize`.
 */
export type ToolTabSize = TabSize | "xs" | "2xs"
/** A Tool Tab Bar's sizes: its tray's height on the control scale. Its tabs are one size down (`2xs` inside `xs`). */
export type ToolTabBarSize = Exclude<ToolTabSize, "2xs">
/**
 * Classic Tab and Classic Tab Bar carry one step ABOVE Large (Figma
 * `ClassicTab` State=*, Size=Display, node 4892:26916, and `ClassicTabBar`
 * Size=Display, node 4892:26842). It is not simply a bigger Large: the label
 * is the DISPLAY typeface at `display-sm-bold` rather than Brand Label Text,
 * and the selected underline is the Brand Gradient rather than a flat
 * `primary-action`. Tool Tab and Segmented Control have no Display in Figma.
 */
export type ClassicTabSize = TabSize | "display"

/** True when a Base UI Tabs root is already above us. */
const TabsScopeContext = createContext(false)

/** The active value, mirrored from the root so a tab can tell whether it is active (e.g. to mute its tooltip). */
const TabsValueContext = createContext<TabValue | null>(null)
export const useActiveTabValue = () => useContext(TabsValueContext)

/** Controlled/uncontrolled value plumbing shared by `Tabs` and a standalone `TabList`. */
function useTrackedValue(value: TabValue | null | undefined, defaultValue: TabValue | null | undefined, onValueChange?: (value: TabValue) => void) {
    const [uncontrolled, setUncontrolled] = useState<TabValue | null>(defaultValue ?? null)
    const current = value !== undefined ? value : uncontrolled
    const handleChange = useCallback(
        (next: TabValue) => {
            setUncontrolled(next)
            onValueChange?.(next)
        },
        [onValueChange],
    )
    return [current, handleChange] as const
}

/** Settings a bar hands to the tabs it contains. */
export type TabBarContextValue = {
    /** Widest of the bar sizes: only Tool Tab Bar can be `xs`, only Classic Tab Bar can be `display`. */
    size: ToolTabSize | "display"
    /** Tabs share the bar's width equally (Segmented Control). */
    stretch: boolean
    /** Show labels on every tab, or only on the active one (Figma Tool Tab Bar). */
    labels: "always" | "active"
    /** The bar draws the active state with a sliding `Tabs.Indicator`, so tabs must not draw their own. */
    indicator: boolean
    /** Tool Tab Bar only: a column of tabs (↑ / ↓ move focus). */
    orientation?: "horizontal" | "vertical"
    /** Tool Tab Bar, vertical only: square tiles (`stacked`) or full-width pills (`inline`). */
    layout?: "stacked" | "inline"
    /** Tool Tab Bar: neutral tabs instead of brand-tinted. */
    generic?: boolean
}
export const TabBarContext = createContext<TabBarContextValue | null>(null)
export const useTabBar = () => useContext(TabBarContext)

export type TabsProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
    /** Controlled active tab. `null` = none. */
    value?: TabValue | null
    /** Initial active tab (uncontrolled). Defaults to the first tab. */
    defaultValue?: TabValue | null
    onValueChange?: (value: TabValue) => void
    orientation?: "horizontal" | "vertical"
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
    ({value, defaultValue, onValueChange, orientation, children, ...props}, ref) => {
        const [current, handleChange] = useTrackedValue(value, defaultValue, onValueChange)
        return (
            <TabsScopeContext.Provider value={true}>
                <TabsValueContext.Provider value={current}>
                    <BaseTabs.Root
                        ref={ref}
                        value={value}
                        defaultValue={defaultValue}
                        onValueChange={(next) => handleChange(next as TabValue)}
                        orientation={orientation}
                        {...props}
                    >
                        {children}
                    </BaseTabs.Root>
                </TabsValueContext.Provider>
            </TabsScopeContext.Provider>
        )
    },
)
Tabs.displayName = "Tabs"

export type TabPanelProps = ComponentProps<"div"> & {
    value: TabValue
    /** Keep the panel in the DOM while hidden. */
    keepMounted?: boolean
}

export const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(({value, keepMounted, className, ...props}, ref) => (
    <BaseTabs.Panel
        ref={ref}
        value={value}
        keepMounted={keepMounted}
        className={cn("focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action", className)}
        {...props}
    />
))
TabPanel.displayName = "TabPanel"

/** Selection props a bar accepts when it is used without `<Tabs>`. */
export type StandaloneSelectionProps = Pick<TabsProps, "value" | "defaultValue" | "onValueChange">

export type TabListProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
    StandaloneSelectionProps & {
        /** Arrow keys activate tabs as they move focus (otherwise Enter / Space). */
        activateOnFocus?: boolean
        loopFocus?: boolean
        /** Keyboard axis when the list makes its own root (inside `<Tabs>`, set it there). */
        orientation?: "horizontal" | "vertical"
    }

/** A Base UI `Tabs.List` that provides its own root when used outside `<Tabs>`. */
export const TabList = forwardRef<HTMLDivElement, TabListProps>(
    ({value, defaultValue, onValueChange, activateOnFocus, loopFocus, orientation, ...listProps}, ref) => {
        const inScope = useContext(TabsScopeContext)
        const [current, handleChange] = useTrackedValue(value, defaultValue, onValueChange)
        const list = <BaseTabs.List ref={ref} activateOnFocus={activateOnFocus} loopFocus={loopFocus} {...listProps} />
        if (inScope) return list
        return (
            <TabsScopeContext.Provider value={true}>
                <TabsValueContext.Provider value={current}>
                    <BaseTabs.Root className="contents" value={value} defaultValue={defaultValue} onValueChange={(next) => handleChange(next as TabValue)} orientation={orientation}>
                        {list}
                    </BaseTabs.Root>
                </TabsValueContext.Provider>
            </TabsScopeContext.Provider>
        )
    },
)
TabList.displayName = "TabList"
