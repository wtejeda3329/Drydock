import {type ComponentProps, forwardRef, useMemo, useRef} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import {cn} from '../../../lib/cn'
import {keepRingInView, useScrollsSideways} from '../../../lib/ringRoom'
import {type ClassicTabSize, type StandaloneSelectionProps, TabBarContext, TabList} from './Tabs'

/**
 * ClassicTabBar — mirrors the Figma `ClassicTabBar` component: a full-width
 * strip on `surface-primary-elevation-1` with a `stroke-neutral-subtle`
 * baseline, `3xl` side padding, and `ClassicTab`s spaced by `xl`. Figma
 * centres the tab group; `align="start"` left-aligns it. Content wider than
 * the bar scrolls sideways (Figma clips it). The active underline is a Base UI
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

/** The ring's reach on a ClassicTab (outline 2 + offset 4), kept clear of the bar's edges. */
const ringInView = keepRingInView(6)
/** Whether the tab list is wider than the scroller's room for it, so the bar scrolls. */
const listOverflows = (scroller: HTMLElement) => {
    const list = scroller.querySelector<HTMLElement>("[role=tablist]")
    const start = parseFloat(getComputedStyle(scroller).paddingInlineStart) || 0
    return list !== null && list.offsetWidth > scroller.clientWidth - start + 0.5
}

export const ClassicTabBar = forwardRef<HTMLDivElement, ClassicTabBarProps>(
    (
        {
            size = "sm", align = "center", filled = false, generic = false, value, defaultValue, onValueChange, activateOnFocus, loopFocus, listClassName, className, children,
            // The tab list's name and id, not its box's: on the box they named a generic div and the tablist went unnamed.
            "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, id,
            ...props
        },
        ref,
    ) => {
        const context = useMemo(() => ({size, stretch: false, labels: "always" as const, indicator: true, generic}), [size, generic])
        const scroller = useRef<HTMLDivElement>(null)
        const scrolls = useScrollsSideways(scroller, listOverflows)
        return (
            <TabBarContext.Provider value={context}>
                {/* The bar's box: its baseline, its fill and its place on the page. `min-w-0`: it gives way in a row, as
                    the scroller it used to be did. */}
                <div
                    ref={ref}
                    className={cn(
                        "flex w-full min-w-0 flex-col",
                        "border-b border-stroke-neutral-subtle",
                        filled && "bg-surface-primary-elevation-1",
                        className,
                    )}
                    {...props}
                >
                    <div
                        ref={scroller}
                        onFocus={ringInView}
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
                            "flex flex-col items-start overflow-x-auto overflow-y-clip [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                            // ★ Room for a focused tab's ring (2026-12-11). A scroller clips at its padding box, and the
                            // tabs touched this one's edges, so the ring (2px, 4px out) was cut off above, below and at
                            // the ends. The scroller reaches 6px past the bar above, below and at its START and pads it
                            // back, so the tabs sit where they did. Never past its END: a box past the end widens the
                            // page (or the panel) it touches, and a phone's page then wobbles sideways (found in review
                            // the same day; a box past the start can't be scrolled to, so it widens nothing). The END's
                            // room is the list's own (below), and `scroll-padding` and `ringInView` keep a focused tab
                            // clear of both edges. A filled bar needs neither end: its strip's padding is the room. The room takes no
                            // pointer: it would catch clicks meant for whatever is within 6px of the bar (the tabs take
                            // theirs back, and the wheel still scrolls them).
                            // eslint-disable-next-line drydock/no-raw-values -- the focus ring's reach (outline 2 + offset 4 on ClassicTab), not spacing
                            filled ? "-my-[6px] py-[6px] scroll-px-[6px] pointer-events-none" : "-my-[6px] -ms-[6px] py-[6px] ps-[6px] scroll-px-[6px] pointer-events-none",
                        )}
                    >
                        <TabList
                            value={value}
                            defaultValue={defaultValue}
                            onValueChange={onValueChange}
                            activateOnFocus={activateOnFocus}
                            loopFocus={loopFocus}
                            aria-label={ariaLabel}
                            aria-labelledby={ariaLabelledBy}
                            aria-describedby={ariaDescribedBy}
                            id={id}
                            className={cn(
                                // ⚠️ `w-max` so the list keeps its natural width inside
                                // the scroller instead of being squeezed back to the
                                // box. Squeezing is how "Subscription" becomes
                                // "Subscrip…" — the row stops overflowing and starts
                                // lying about what is there.
                                "pointer-events-auto relative flex w-max items-center gap-xl",
                                // Centred by its margins, which give way when it doesn't fit: centring the column
                                // pushed a list too wide for the bar out on BOTH sides, and nothing scrolls to the
                                // left of where a scroller starts, so the first tabs were cut off (2026-12-11).
                                align === "center" && "mx-auto",
                                // The filled strip's sides are the list's own, so a finger or a wheel there still
                                // scrolls the bar (they were the scroller's padding, under the tabs as they scroll).
                                filled && "px-3xl",
                                // The end's ring room: 6px past the last tab that only a scroll can reach, and only when
                                // the bar scrolls anyway (Tej's pick "Room at the Start", 2026-12-11): a bar its tabs
                                // fill would scroll 6px for it, so its last tab's ring is cut at the end instead. Out of
                                // the flow, so the list is centred and sized as it was; inside the scroller, so it
                                // widens nothing else. A pixel past the ring's 6: a scroll ends on a whole pixel, so
                                // tabs that end on a fraction of one kept that much of the last ring hidden.
                                !filled && scrolls && "after:pointer-events-none after:absolute after:start-full after:top-0 after:h-px after:w-[7px] after:content-['']",
                                listClassName,
                            )}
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
                </div>
            </TabBarContext.Provider>
        )
    },
)
ClassicTabBar.displayName = "ClassicTabBar"
