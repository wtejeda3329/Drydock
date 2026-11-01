import {type ComponentProps, forwardRef, useMemo} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import {cva} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {controlHeight, stepDown} from '../../../lib/controlSize'
import {type StandaloneSelectionProps, TabBarContext, TabList, type ToolTabBarSize} from './Tabs'

/**
 * SegmentedControl — mirrors the Figma `SegmentedControl` set (Size).
 *
 * A full-width pill on the base surface whose `ToolTab`s share the width
 * equally. Its size is its height on the control scale; the segments are one
 * size down, inset 4px. The active pill is a Base UI
 * `Tabs.Indicator` that slides between segments. Carries the Mist Shadow md
 * by default (`elevated`); pass `elevated={false}` on a plain surface. `tint`
 * picks the track: `base` (the Figma track, `surface-elevation-0`) or `neutral`
 * (a 10 % neutral wash) for a page that is itself tinted — the CombJelly
 * portal's blue-grey, where the base track reads as a hole. Renders a
 * Base UI `Tabs.List`; use it inside `<Tabs>` with panels, or alone as a
 * value picker with `value` / `onValueChange`. Arrow keys switch the value
 * immediately.
 */
export const segmentedControlStyles = cva(
    // ★ The track is its size tall on the control scale (40 / 48 / 56) and its segments one size down, centred,
    // so 4px of track shows around the sliding pill (Tej, 2026-10-31). It was 48 / 72 / 88.
    ["relative flex items-center gap-2xs px-2xs w-full rounded-pill"],
    {
        variants: {
            tint: {
                base: "bg-surface-elevation-0",
                neutral: "bg-surface-transparent-neutral-10",
            },
            // Each size keeps the segments of the old control that maps to it (docs/size-scale-migration.md): the
            // old Small's 48 segments sit in `lg`, the old Medium's 56 in `xl`, the old Large's 72 in `3xl`.
            size: {
                "3xl": controlHeight["3xl"],
                "2xl": controlHeight["2xl"],
                xl: controlHeight.xl,
                lg: controlHeight.lg,
                md: controlHeight.md,
                sm: controlHeight.sm,
                xs: controlHeight.xs,
            },
            elevated: {
                true: "mist-shadow-md",
                false: "",
            },
        },
        defaultVariants: {size: "md", elevated: true, tint: "base"},
    },
)

export type SegmentedControlProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
    StandaloneSelectionProps & {
        /** Figma Size — sizes every segment. */
        size?: ToolTabBarSize
        /** Arrow keys activate as they move focus. Default true — a segmented control is a value picker. */
        activateOnFocus?: boolean
        loopFocus?: boolean
        /** Mist Shadow md + backdrop blur (Figma). Default true; turn off on a plain surface. */
        elevated?: boolean
        /** The track. `base` (default) is the Figma track, `surface-elevation-0`. `neutral` is a 10 % neutral wash
         *  that takes on the page under it, for a tinted page where the base track reads as a hole — the CombJelly
         *  portal's blue-grey (Tej, 2026-10-28). The sliding pill is the same either way. */
        tint?: "base" | "neutral"
        /**
         * Neutral instead of brand-tinted (Tej, 2026-10-31), as `ToolTabBar generic`: the sliding pill on a 25 %
         * neutral fill (Toolbar's "on"), the segments at 50 % ink, 75 % on hover and primary when selected (the brand
         * version's steps, in neutral). For internal tools and text-heavy pages; pair it with `tint="neutral"` on a tinted page.
         */
        generic?: boolean
    }

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
    ({size = "md", activateOnFocus = true, elevated = true, tint = "base", generic = false, className, children, ...props}, ref) => {
        const context = useMemo(() => ({size: stepDown[size], stretch: true, labels: "always" as const, indicator: true, generic}), [size, generic])
        return (
            <TabBarContext.Provider value={context}>
                <TabList ref={ref} activateOnFocus={activateOnFocus} className={cn(segmentedControlStyles({size, elevated, tint}), className)} {...props}>
                    <BaseTabs.Indicator
                        aria-hidden
                        className={cn(
                            "absolute left-0 top-0 z-0 rounded-pill",
                            generic ? "bg-surface-transparent-primary-25-inverted" : "bg-surface-primary-elevation-4",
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
