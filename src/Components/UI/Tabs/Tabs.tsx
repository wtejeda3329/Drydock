import {type ComponentProps, createContext, forwardRef, useContext} from 'react'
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

/** True when a Base UI Tabs root is already above us. */
const TabsScopeContext = createContext(false)

/** Settings a bar hands to the tabs it contains. */
export type TabBarContextValue = {
    size: TabSize
    /** Tabs share the bar's width equally (Segmented Control). */
    stretch: boolean
    /** Show labels on every tab, or only on the active one (Figma Tool Tab Bar). */
    labels: "always" | "active"
    /** The bar draws the active state with a sliding `Tabs.Indicator`, so tabs must not draw their own. */
    indicator: boolean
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
    ({value, defaultValue, onValueChange, orientation, children, ...props}, ref) => (
        <TabsScopeContext.Provider value={true}>
            <BaseTabs.Root
                ref={ref}
                value={value}
                defaultValue={defaultValue}
                onValueChange={onValueChange ? (next) => onValueChange(next as TabValue) : undefined}
                orientation={orientation}
                {...props}
            >
                {children}
            </BaseTabs.Root>
        </TabsScopeContext.Provider>
    ),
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
    }

/** A Base UI `Tabs.List` that provides its own root when used outside `<Tabs>`. */
export const TabList = forwardRef<HTMLDivElement, TabListProps>(
    ({value, defaultValue, onValueChange, activateOnFocus, loopFocus, ...listProps}, ref) => {
        const inScope = useContext(TabsScopeContext)
        const list = <BaseTabs.List ref={ref} activateOnFocus={activateOnFocus} loopFocus={loopFocus} {...listProps} />
        if (inScope) return list
        return (
            <TabsScopeContext.Provider value={true}>
                <BaseTabs.Root
                    className="contents"
                    value={value}
                    defaultValue={defaultValue}
                    onValueChange={onValueChange ? (next) => onValueChange(next as TabValue) : undefined}
                >
                    {list}
                </BaseTabs.Root>
            </TabsScopeContext.Provider>
        )
    },
)
TabList.displayName = "TabList"
