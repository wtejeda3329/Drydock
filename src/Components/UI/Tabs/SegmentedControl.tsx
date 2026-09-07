import {type ComponentProps, forwardRef, useMemo} from 'react'
import {cva} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {type StandaloneSelectionProps, TabBarContext, TabList, type TabSize} from './Tabs'

/**
 * SegmentedControl — mirrors the Figma `SegmentedControl` set (Size).
 *
 * A full-width pill on the base surface whose `ToolTab`s share the width
 * equally. Small has no inner padding (the active pill fills the control);
 * Medium and Large inset the tabs by `xs`. Renders a Base UI `Tabs.List`;
 * use it inside `<Tabs>` with panels, or alone as a value picker with
 * `value` / `onValueChange`. Arrow keys switch the value immediately.
 */
export const segmentedControlStyles = cva(
    ["flex items-stretch gap-xs w-full rounded-pill", "bg-surface-elevation-0 mist-shadow-md"],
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
        const context = useMemo(() => ({size, stretch: true, labels: "always" as const}), [size])
        return (
            <TabBarContext.Provider value={context}>
                <TabList ref={ref} activateOnFocus={activateOnFocus} className={cn(segmentedControlStyles({size}), className)} {...props}>
                    {children}
                </TabList>
            </TabBarContext.Provider>
        )
    },
)
SegmentedControl.displayName = "SegmentedControl"
