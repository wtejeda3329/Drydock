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
 *
 * ★ Plain by default (Tej, 2026-10-31): just the tabs on the page's own
 * surface over the baseline, with no side padding so the first tab lines up
 * with the content under it. `filled` is the Figma strip (the fill and `3xl`
 * side padding), for a bar that runs edge to edge as its own band — under an
 * app header, across a full-width region. A filled strip inside a reading
 * column looks like a stray banner.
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
        /**
         * The Figma strip: `surface-primary-elevation-1` and `3xl` side padding. Only for a bar that runs edge to
         * edge as its own band (under an app header, across a full-width region). Default false: the tabs sit on
         * the page over the baseline, flush with the content.
         */
        filled?: boolean
        /**
         * A neutral underline (`text-primary`) instead of the brand's (Tej, 2026-10-31), for internal tools and
         * text-heavy pages. At `display` it replaces the Brand Gradient too.
         */
        generic?: boolean
    }

export const ClassicTabBar = forwardRef<HTMLDivElement, ClassicTabBarProps>(
    ({size = "sm", align = "center", filled = false, generic = false, value, defaultValue, onValueChange, activateOnFocus, loopFocus, listClassName, className, children, ...props}, ref) => {
        const context = useMemo(() => ({size, stretch: false, labels: "always" as const, indicator: true, generic}), [size, generic])
        return (
            <TabBarContext.Provider value={context}>
                <div
                    ref={ref}
                    className={cn(
                        // ⚠️ `overflow-x-auto`, where this was `overflow-clip`.
                        // Four `md` tabs need about 436px; an iPhone 13 has
                        // 390 and a small phone 320 — so the last tabs sat
                        // off the right edge with NOTHING SCROLLING to reach
                        // them. Measured on a live account page 2026-09-24:
                        // a paying member could not open their own Profile.
                        //
                        // A tab bar that does not fit has to scroll, not
                        // disappear. `overflow-y` cannot stay visible once x
                        // is not — CSS computes it to auto — so it is pinned
                        // to `clip`, which keeps the active indicator.
                        //
                        // No visible scrollbar: it would sit across the
                        // bottom border, where the indicator lives.
                        "flex flex-col w-full overflow-x-auto overflow-y-clip [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                        "border-b border-stroke-neutral-subtle",
                        filled && "bg-surface-primary-elevation-1 px-3xl",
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
                        // ⚠️ `w-max` so the list keeps its natural width inside
                        // the scroller instead of being squeezed back to the
                        // box. Squeezing is how "Subscription" becomes
                        // "Subscrip…" — the row stops overflowing and starts
                        // lying about what is there.
                        className={cn("relative flex w-max items-center gap-xl", listClassName)}
                    >
                        <BaseTabs.Indicator
                            aria-hidden
                            className={cn(
                                "absolute bottom-0 left-0",
                                // A gradient cannot ride on a border, so Display's
                                // underline is a 2px background instead.
                                // ⚠️ `gradient-brand-x`. The corner rule collapses on a bar two
                                // pixels tall — the whole sweep lands in about four
                                // pixels of height and the end stops never appear, so
                                // this read as two colours rather than four.
                                generic ? "h-0 border-b-2 border-text-primary" : size === "display" ? "h-[2px] gradient-brand-x" : "h-0 border-b-2 border-primary-action",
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
