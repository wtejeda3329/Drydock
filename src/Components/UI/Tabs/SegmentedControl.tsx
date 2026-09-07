import {type ComponentProps, forwardRef, useMemo} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import {cva} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {type StandaloneSelectionProps, TabBarContext, TabList, type TabSize} from './Tabs'

/**
 * SegmentedControl — mirrors the Figma `SegmentedControl` set (Size).
 *
 * A full-width pill on the base surface whose `ToolTab`s share the width
 * equally. Small has no inner padding (the active pill fills the control);
 * Medium and Large inset the tabs by `xs`. The active pill is a Base UI
 * `Tabs.Indicator` that slides between segments. No shadow by default —
 * add `mist-shadow-md` at the instance when the control floats. Renders a
 * Base UI `Tabs.List`; use it inside `<Tabs>` with panels, or alone as a
 * value picker with `value` / `onValueChange`. Arrow keys switch the value
 * immediately.
 */
export const segmentedControlStyles = cva(
    ["relative flex items-stretch gap-xs w-full rounded-pill", "bg-surface-elevation-0"],
    {
        variants: {
            size: {
                lg: "p-xs",
                md: "p-xs",
                sm: "p-0",
            },
        },
        defaultVariants: {size: "md"},
    },
)

export type SegmentedControlProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
    StandaloneSelectionProps & {
        /** Figma Size — sizes every segment. */
        size?: TabSize
        /** Arrow keys activate as they move focus. Default true — a segmented control is a value picker. */
        activateOnFocus?: boolean
        loopFocus?: boolean
    }

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
    ({size = "md", activateOnFocus = true, className, children, ...props}, ref) => {
        const context = useMemo(() => ({size, stretch: true, labels: "always" as const, indicator: true}), [size])
        return (
            <TabBarContext.Provider value={context}>
                <TabList ref={ref} activateOnFocus={activateOnFocus} className={cn(segmentedControlStyles({size}), className)} {...props}>
                    <BaseTabs.Indicator
                        aria-hidden
                        className={cn(
                            "absolute left-0 top-0 z-0 rounded-pill bg-surface-primary-elevation-4",
                            "h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top)",
                            "transition-[translate,width,height] duration-300 ease-in-out",
                        )}
                    />
                    {children}
                </TabList>
            </TabBarContext.Provider>
        )
    },
)
SegmentedControl.displayName = "SegmentedControl"
