import {type ComponentProps, forwardRef, useMemo} from 'react'
import {cn} from '../../../lib/cn'
import {TooltipProvider} from '../Tooltip/Tooltip'
import {type StandaloneSelectionProps, TabBarContext, TabList, type ToolTabSize} from './Tabs'

/**
 * ToolTabBar — mirrors the Figma `ToolTabBar` component: a floating pill
 * tray of `ToolTab`s (mist shadow, backdrop blur, inverted 10% primary fill).
 *
 * Figma shows the label on the active tab only, with the rest collapsed to
 * icons — that is `labels="active"` (the default); the label unfolds and the
 * bar re-flows over 300ms when the selection moves; collapsed tabs show their
 * label in a tooltip, grouped so the second opens instantly. Use
 * `labels="always"` for a conventional labeled bar. Renders a Base UI `Tabs.List`; wrap it in
 * `<Tabs>` with `TabPanel`s, or use it alone with `value` / `onValueChange`.
 */
export type ToolTabBarProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
    StandaloneSelectionProps & {
        /** Sizes every tab in the bar. Figma's bar uses Large. */
        size?: ToolTabSize
        /** `active` (Figma): only the active tab shows its label. */
        labels?: "always" | "active"
        /** Arrow keys activate as they move focus. Default false (Enter / Space activates). */
        activateOnFocus?: boolean
        loopFocus?: boolean
        /** `vertical` stacks Vertical tiles in a column (↑ / ↓ move focus; labels always show). */
        orientation?: "horizontal" | "vertical"
        /** Labelled tabs grow to fill the bar's width (Figma: "the tab items can be extended to fill the width"). */
        stretch?: boolean
    }

export const ToolTabBar = forwardRef<HTMLDivElement, ToolTabBarProps>(
    ({size = "lg", labels = "active", orientation = "horizontal", stretch = false, className, children, ...props}, ref) => {
        const context = useMemo(() => ({size, stretch, labels, indicator: false, orientation}), [size, stretch, labels, orientation])
        return (
            <TabBarContext.Provider value={context}>
                <TabList
                    ref={ref}
                    orientation={orientation}
                    className={cn(
                        "inline-flex items-center",
                        // The tray tightens at Xs (Figma ToolTabBar Size=Xsmall,
                        // 4881:11780): 2xs padding and gap instead of xs, so the
                        // bar is 50 tall around a 42 tab.
                        size === "xs" ? "gap-2xs p-2xs" : "gap-xs p-xs",
                        stretch ? "flex w-full" : "w-max",
                        orientation === "vertical" ? "flex-col rounded-md" : "rounded-pill",
                        "bg-surface-transparent-primary-action-10-inverted mist-shadow-md",
                        className,
                    )}
                    {...props}
                >
                    <TooltipProvider>{children}</TooltipProvider>
                </TabList>
            </TabBarContext.Provider>
        )
    },
)
ToolTabBar.displayName = "ToolTabBar"
