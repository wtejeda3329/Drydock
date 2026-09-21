import {type ComponentProps, forwardRef, useMemo} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import {cn} from '../../../lib/cn'
import {type ClassicTabSize, type StandaloneSelectionProps, TabBarContext, TabList} from './Tabs'

/**
 * ClassicTabBar — mirrors the Figma `ClassicTabBar` component: a full-width
 * strip on `surface-primary-elevation-1` with a `stroke-neutral-subtle`
 * baseline, `3xl` side padding, and `ClassicTab`s spaced by `xl`. Figma
 * centres the tab group; `align="start"` left-aligns it. Content wider than
 * the bar is clipped, as in Figma. The active underline is a Base UI
 * `Tabs.Indicator` that slides between tabs.
 *
 * Renders a Base UI `Tabs.List` inside the strip; use it in `<Tabs>` with
 * `TabPanel`s, or alone with `value` / `onValueChange`.
 *
 * At **Display** (Figma Size=Display, node 4892:26842) the indicator carries
 * the **Brand Gradient** instead of a flat `primary-action`, matching the
 * Display tab's own underline. Everything else about the strip is unchanged.
 */
export type ClassicTabBarProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
    StandaloneSelectionProps & {
        /** Sizes every tab in the bar. Figma's bar uses Small. */
        size?: ClassicTabSize
        /** Where the tab group sits in the strip. Figma centres it. */
        align?: "center" | "start"
        /** Arrow keys activate as they move focus. Default false (Enter / Space activates). */
        activateOnFocus?: boolean
        loopFocus?: boolean
        /** Class for the inner tab list. */
        listClassName?: string
    }

export const ClassicTabBar = forwardRef<HTMLDivElement, ClassicTabBarProps>(
    ({size = "sm", align = "center", value, defaultValue, onValueChange, activateOnFocus, loopFocus, listClassName, className, children, ...props}, ref) => {
        const context = useMemo(() => ({size, stretch: false, labels: "always" as const, indicator: true}), [size])
        return (
            <TabBarContext.Provider value={context}>
                <div
                    ref={ref}
                    className={cn(
                        "flex flex-col w-full overflow-clip px-3xl",
                        "bg-surface-primary-elevation-1 border-b border-stroke-neutral-subtle",
                        align === "center" ? "items-center" : "items-start",
                        className,
                    )}
                    {...props}
                >
                    <TabList
                        value={value}
                        defaultValue={defaultValue}
                        onValueChange={onValueChange}
                        activateOnFocus={activateOnFocus}
                        loopFocus={loopFocus}
                        className={cn("relative flex items-center gap-xl", listClassName)}
                    >
                        <BaseTabs.Indicator
                            aria-hidden
                            className={cn(
                                "absolute bottom-0 left-0",
                                // A gradient cannot ride on a border, so Display's
                                // underline is a 2px background instead.
                                size === "display" ? "h-[2px] gradient-brand" : "h-0 border-b-2 border-primary-action",
                                "w-(--active-tab-width) translate-x-(--active-tab-left)",
                                "transition-[translate,width] duration-300 ease-in-out",
                            )}
                        />
                        {children}
                    </TabList>
                </div>
            </TabBarContext.Provider>
        )
    },
)
ClassicTabBar.displayName = "ClassicTabBar"
