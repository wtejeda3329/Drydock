import {type ComponentProps, createContext, forwardRef, useCallback, useContext, useLayoutEffect, useState} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import {cn} from '../../../lib/cn'

/**
 * Shared plumbing for the Figma *Tabs* page (Pill Tab, Pill Tab Bar,
 * Segmented Control, Classic Tab, Classic Tab Bar), all built on Base UI Tabs.
 *
 * `Tabs` is the root that owns the active value and hosts `TabPanel`s. Every
 * bar renders a Base UI `Tabs.List`; when a bar is used on its own (a value
 * picker with no panels) it wraps itself in its own root, so
 * `<SegmentedControl value onValueChange>` works without `<Tabs>`.
 *
 * ⚠️ Base UI's root keeps ONE list of tabs, so a second bar that joined it replaced the page's tabs and the page went
 * blank (a Segmented Control in a panel, 2026-12-11). Only the root's own bar joins it: a bar inside a `TabPanel`, or
 * one given a `value`, `defaultValue` or `onValueChange` of its own, is its own value picker with its own root.
 */
export type TabValue = string | number
/** The three sizes every tab family has had since Figma. Kept for products that import it. */
export type TabSize = "lg" | "md" | "sm"
/**
 * ★ Tab sizes are steps on the control scale (src/lib/controlSize.ts, Tej 2026-10-31): a size is the outer height.
 * A Pill Tab runs `2xs` to `2xl`; its bar, and a Segmented Control, run `xs` to `3xl` and hold tabs one size down.
 * docs/size-scale-migration.md maps the sizes products used before.
 */
export type PillTabSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl"
/** A Pill Tab Bar's sizes: its tray's height on the control scale. Its tabs are one size down (`2xs` inside `xs`). */
export type PillTabBarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl"
/**
 * Classic Tab and Classic Tab Bar: `sm` to `3xl` on the control scale, plus `display` (Figma `ClassicTab`
 * Size=Display, node 4892:26916): `3xl` tall, but the label is the DISPLAY typeface at `display-3xl-bold` rather than
 * Brand Label Text, and the selected underline is the Brand Gradient rather than a flat `primary-action`.
 */
export type ClassicTabSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "display"

/** True when a Base UI Tabs root is already above us, for its own bar (a panel's content is outside it again). */
const TabsScopeContext = createContext(false)

type Orientation = "horizontal" | "vertical"
/**
 * A bar inside `<Tabs>` hands the root its keyboard axis (a vertical Pill Tab Bar), since Base UI reads ↑ / ↓ and
 * `aria-orientation` from the root. `<Tabs orientation>` wins when it's set.
 */
const TabsOrientationContext = createContext<((orientation: Orientation | undefined) => void) | null>(null)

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
    /** The size the bar hands its tabs: a Pill Tab size (already one step down from a tray) or a Classic Tab size. */
    size: PillTabSize | ClassicTabSize
    /** Tabs share the bar's width equally (Segmented Control). */
    stretch: boolean
    /** Show labels on every tab, or only on the active one (Pill Tab Bar, as Figma draws it). */
    labels: "always" | "active"
    /** The bar draws the active state with a sliding `Tabs.Indicator`, so tabs must not draw their own. */
    indicator: boolean
    /**
     * A horizontal Pill Tab Bar: the bar paints the active pill and moves it (`pillMotion.tsx`), so a tab paints no
     * active fill and animates no layout of its own. Unlike `indicator`, tabs keep their hover fill.
     */
    pill?: boolean
    /** Pill Tab Bar only: a column of tabs (↑ / ↓ move focus). */
    orientation?: "horizontal" | "vertical"
    /** Pill Tab Bar, vertical only: square tiles (`stacked`) or full-width pills (`inline`). */
    layout?: "stacked" | "inline"
    /** Pill Tab Bar: neutral tabs instead of brand-tinted. */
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
    /** The keyboard axis. Unset, the bar's own (a vertical Pill Tab Bar is vertical), else horizontal. */
    orientation?: Orientation
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
    ({value, defaultValue, onValueChange, orientation, children, ...props}, ref) => {
        const [current, handleChange] = useTrackedValue(value, defaultValue, onValueChange)
        const [barOrientation, setBarOrientation] = useState<Orientation>()
        return (
            <TabsScopeContext.Provider value={true}>
                <TabsOrientationContext.Provider value={setBarOrientation}>
                    <TabsValueContext.Provider value={current}>
                        <BaseTabs.Root
                            ref={ref}
                            value={value}
                            defaultValue={defaultValue}
                            onValueChange={(next) => handleChange(next as TabValue)}
                            orientation={orientation ?? barOrientation}
                            {...props}
                        >
                            {children}
                        </BaseTabs.Root>
                    </TabsValueContext.Provider>
                </TabsOrientationContext.Provider>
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

export const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(({value, keepMounted, className, children, ...props}, ref) => (
    <BaseTabs.Panel
        ref={ref}
        value={value}
        keepMounted={keepMounted}
        className={cn("focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink", className)}
        {...props}
    >
        {/* What a panel holds is outside the root's bar: a bar in it is a value picker of its own. */}
        <TabsScopeContext.Provider value={false}>{children}</TabsScopeContext.Provider>
    </BaseTabs.Panel>
))
TabPanel.displayName = "TabPanel"

/** Selection props a bar accepts when it is used without `<Tabs>`. */
export type StandaloneSelectionProps = Pick<TabsProps, "value" | "defaultValue" | "onValueChange">

export type TabListProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
    StandaloneSelectionProps & {
        /** Arrow keys activate tabs as they move focus (otherwise Enter / Space). */
        activateOnFocus?: boolean
        loopFocus?: boolean
        /** Keyboard axis. Inside `<Tabs>` it becomes the root's, unless `<Tabs orientation>` is set. */
        orientation?: Orientation
    }

/**
 * A Base UI `Tabs.List`. It joins the `<Tabs>` above it, or provides its own root: outside `<Tabs>`, inside a
 * `TabPanel`, or given a `value`, `defaultValue` or `onValueChange` of its own.
 */
export const TabList = forwardRef<HTMLDivElement, TabListProps>(
    ({value, defaultValue, onValueChange, activateOnFocus, loopFocus, orientation, ...listProps}, ref) => {
        const inScope = useContext(TabsScopeContext)
        const setRootOrientation = useContext(TabsOrientationContext)
        const joinsRoot = inScope && value === undefined && defaultValue === undefined && onValueChange === undefined
        const [current, handleChange] = useTrackedValue(value, defaultValue, onValueChange)
        // Before paint, so ↑ / ↓ and `aria-orientation` are right from the first frame.
        useLayoutEffect(() => {
            if (!joinsRoot || !orientation || !setRootOrientation) return
            setRootOrientation(orientation)
            return () => setRootOrientation(undefined)
        }, [joinsRoot, orientation, setRootOrientation])
        const list = <BaseTabs.List ref={ref} activateOnFocus={activateOnFocus} loopFocus={loopFocus} {...listProps} />
        if (joinsRoot) return list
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
