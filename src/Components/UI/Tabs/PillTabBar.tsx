import {type ComponentProps, forwardRef, useMemo} from 'react'
import {cn} from '../../../lib/cn'
import {controlHeight, stepDown} from '../../../lib/controlSize'
import {TooltipProvider} from '../Tooltip/Tooltip'
import {type StandaloneSelectionProps, TabBarContext, TabList, type PillTabBarSize} from './Tabs'

/**
 * PillTabBar — mirrors the Figma `ToolTabBar` set. Named `ToolTabBar` until 2026-12-09: Tej picked "Pill Tab Bar"
 * because `Toolbar` and `ToolTabBar` were too easy to confuse.
 *
 * Tabs, not tools: exactly one tab is selected, one view or context at a time — the job of a `ClassicTabBar`, as
 * pills in a tray. Actions, toggles that stay on and menus belong in a `Toolbar`, which shares this tray.
 *
 * - **ToolTabBar/Horizontal** (default): a floating pill tray of `PillTab`s
 *   (mist shadow, backdrop blur, inverted 10% primary fill).
 * - **ToolTabBar/Vertical/Stacked** (`orientation="vertical"`): a column of
 *   square Vertical tiles, icon over label.
 * - **ToolTabBar/Vertical/InLine** (`orientation="vertical" layout="inline"`):
 *   a column of Horizontal pills, icon beside label, every one as wide as the
 *   widest and left-aligned.
 *
 * ⚠️ The vertical bars have NO tray (Figma 4954:491 / 4954:2627): no fill, no
 * padding, no shadow — the tabs sit straight on the page, sidebar-style, and
 * only the active one is filled. The gap is `2xs`, `xs` at Large. Labels
 * always show on a vertical bar.
 *
 *
 * Figma shows the label on the active tab only, with the rest collapsed to
 * icons — that is `labels="active"` (the default); the label unfolds and the
 * bar re-flows over 300ms when the selection moves; collapsed tabs show their
 * label in a tooltip, grouped so the second opens instantly. Use
 * `labels="always"` for a conventional labeled bar. Renders a Base UI `Tabs.List`; wrap it in
 * `<Tabs>` with `TabPanel`s, or use it alone with `value` / `onValueChange`.
 */
export type PillTabBarProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
    StandaloneSelectionProps & {
        /**
         * The tray's height on the control scale (56 / 48 / 40 / 32); its tabs are one size down, so 4px of tray
         * shows around them (Tej, 2026-10-31). A vertical bar has no tray: its tiles take the size itself.
         */
        size?: PillTabBarSize
        /** `active` (Figma): only the active tab shows its label. */
        labels?: "always" | "active"
        /** Arrow keys activate as they move focus. Default false (Enter / Space activates). */
        activateOnFocus?: boolean
        loopFocus?: boolean
        /** `vertical` is a column (↑ / ↓ move focus; labels always show). */
        orientation?: "horizontal" | "vertical"
        /** Vertical only: `stacked` square tiles (default) or `inline` full-width pills. */
        layout?: "stacked" | "inline"
        /** Labelled tabs grow to fill the bar's width (Figma: "the tab items can be extended to fill the width"). */
        stretch?: boolean
        /**
         * Neutral instead of brand-tinted, as `Toolbar generic`: the tray on
         * `surface-elevation-1` with a `stroke-neutral-subtle` edge, 50 %
         * ink, and the active tab on a 25 % neutral fill in primary ink. The
         * default for internal tools and text-heavy pages (help, docs,
         * settings); brand-tinted is for consumer pages (Tej, 2026-10-31).
         */
        generic?: boolean
        /** The tray's Mist Shadow (md). Default true: the bar floats over content. `false` on a plain page. */
        elevated?: boolean
        /**
         * The tray's colour straight from a token, e.g. `surface-transparent-10` (Tej, 2026-10-31), as Accordion's
         * `fill`. A translucent one takes on the page under the bar. The tabs keep their own look (`generic` or not).
         */
        fill?: string
    }

export const PillTabBar = forwardRef<HTMLDivElement, PillTabBarProps>(
    ({size = "lg", labels = "active", orientation = "horizontal", layout = "stacked", stretch = false, generic = false, elevated = true, fill, className, style, children, ...props}, ref) => {
        const tabSize = orientation === "vertical" ? size : stepDown[size]
        const context = useMemo(() => ({size: tabSize, stretch, labels, indicator: false, orientation, layout, generic}), [tabSize, stretch, labels, orientation, layout, generic])
        const vertical = orientation === "vertical"
        return (
            <TabBarContext.Provider value={context}>
                <TabList
                    ref={ref}
                    orientation={orientation}
                    className={cn(
                        vertical
                            ? [
                                  // Stretch, so InLine pills share the widest one's width (tiles are fixed squares).
                                  "inline-flex flex-col items-stretch",
                                  size === "lg" ? "gap-xs" : "gap-2xs",
                              ]
                            : [
                                  // The tray is its size tall, its tabs one size down and centred (Tej, 2026-10-31).
                                  "inline-flex items-center gap-2xs px-2xs rounded-pill",
                                  controlHeight[size],
                                  // An outline, not a border: a border would add 2px to a height that is the scale.
                                  generic ? "outline-solid outline-1 -outline-offset-1 outline-stroke-neutral-subtle bg-surface-elevation-1" : "bg-surface-transparent-primary-action-10-inverted",
                                  elevated && "mist-shadow-md",
                              ],
                        stretch ? "flex w-full" : "w-max",
                        className,
                    )}
                    // A token has no class until Tailwind sees its name written out, so `fill` is a style.
                    style={fill && !vertical ? {backgroundColor: `var(--dd-${fill})`, ...style} : style}
                    {...props}
                >
                    <TooltipProvider>{children}</TooltipProvider>
                </TabList>
            </TabBarContext.Provider>
        )
    },
)
PillTabBar.displayName = "PillTabBar"
