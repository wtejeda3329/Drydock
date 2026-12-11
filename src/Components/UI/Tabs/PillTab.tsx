import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {controlHeight, controlMinWidth} from '../../../lib/controlSize'
import {Tooltip, type TooltipSide} from '../Tooltip/Tooltip'
import {type PillTabSize, type TabValue, useActiveTabValue, useTabBar} from './Tabs'

/**
 * PillTab — mirrors the Figma `PillTab` set 1:1 (State × Size). Named `ToolTab` until 2026-12-09 (Tej
 * picked "Pill Tab Bar": `Toolbar` and `ToolTabBar` were too easy to confuse).
 *
 * A pill tab with a big leading icon. It is a tab: in its bar exactly one is
 * selected, one view or context at a time, as in a `ClassicTabBar`. A tool
 * that acts (an action, a toggle that stays on, a menu) is a `Toolbar` item.
 * `orientation="vertical"` is Figma's PillTab/Vertical (Tej's call
 * 2026-09-07: a prop, not a second component): a fixed square tile —
 * 124 / 100 / 86 with corners md / sm / xs, `p-md` / `p-sm` / `p-sm`, the
 * icon over the label — same states, no trailing icon, label always shown.
 * State comes from Base UI (`data-active`) plus `:hover`. Sizes (Figma
 * Large / Medium / Small / XSmall → `lg` / `md` / `sm` / `xs`) set padding, the
 * Brand Label Text style and the icon sizes (leading 40 / 32 / 20 / 16,
 * trailing 28 / 24 / 16 / 16). Xs (node 4881:11843) is `p-sm gap-2xs label-xs`
 * with both icons at 16 — 42 tall, or 90 wide with a label. The Xs Vertical
 * tile (4954:1752) is a 62 square with `px-xs`.
 * In a vertical `inline` bar the tab is a Horizontal pill that fills the
 * bar's width, its content left-aligned.
 *
 * `count` is Figma's count text (PillTab/Horizontal, Dock's inbox column 262:4651):
 * a number after the label at 70% of its ink — the unread in an inbox, the items in a
 * list. In an inline vertical bar the label takes the room between, so the counts
 * line up at the right edge. Never on a Vertical tile.
 *
 * Lives in a `PillTabBar` or `SegmentedControl`, which hand it size, whether
 * to stretch, and whether the label shows only while active. While no label is
 * visible the leading icon's box is at least one line of label text in both
 * directions, so icon-only tabs are circles the same height as labeled ones
 * (Small: 48, not 44). An active-only label is a grid column (0fr → 1fr).
 * In a horizontal Pill Tab Bar the tab takes its new layout at once and
 * paints no active fill: the bar moves one pill and plays the tabs from where
 * they were (`pillMotion.tsx`). Elsewhere (a SideNav item) the column
 * transitions with a fade, so the tab widens smoothly instead of the label
 * popping in. In a bar with a sliding indicator the tab leaves its active
 * fill to the indicator.
 *
 * Whenever the label is not visible — an icon-only tab, or a collapsed tab in
 * a `labels="active"` bar — hovering or focusing shows a `Tooltip` with the
 * label it would have had (`aria-label` for icon-only tabs), preferring the
 * bottom side (Tej's ruling for unlabelled controls). `tooltip={false}` opts out.
 */
export const pillTabStyles = cva(
    [
        "group inline-flex items-center justify-center whitespace-nowrap cursor-pointer select-none",
        "transition-[color,background-color,border-color,box-shadow,opacity] duration-300",
        // Pressed (src/styles/base.css): a tab only deepens, one rung past its hover, which for a bar that paints its
        // own fills is the chosen tab's fill a moment early. The chosen tab keeps its look: pressing it does nothing.
        "pressable pressed:duration-100",
        // Ink, hover and the active fill live in the compound variants below:
        // they differ between brand-tinted and generic, and between a bar that
        // paints its own fills and one with a sliding indicator.
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
        "data-disabled:opacity-40 data-disabled:text-text-disabled data-disabled:pointer-events-none",
    ],
    {
        variants: {
            // ★ A horizontal tab's HEIGHT is the control scale (src/lib/controlSize.ts, Tej 2026-10-31): 56 / 48 /
            // 40 / 32, and 24 for the tabs inside an `xs` bar; the compound variants below declare it. These set the
            // side padding, gap and label. Tabs used to be 72 / 56 / 48 / 42, their padding plus a line of label.
            // Each step keeps the look of the old tab that maps to it (docs/size-scale-migration.md): `sm` is the old
            // Xs (42), `md` the old Small (48), `lg` the old Medium (56), `2xl` the old Large (72); `xs`, `2xs` and
            // `xl` fill in between, and `3xl` (the `2xl` tab, 80 tall) is for a flush `3xl` Segmented Control.
            // The label is set per orientation, in the compound variants below: a tile is not a pill one size down.
            size: {
                "3xl": "px-md gap-xs",
                "2xl": "px-md gap-xs",
                xl: "px-md gap-xs",
                lg: "px-sm gap-xs",
                md: "px-sm gap-2xs",
                sm: "px-sm gap-2xs",
                xs: "px-sm gap-2xs",
                "2xs": "px-xs gap-3xs",
            },
            stretch: {
                true: "flex-1 min-w-0",
                false: "shrink-0",
            },
            /** False inside a bar whose sliding indicator paints the active pill instead. */
            ownBackground: {
                true: "",
                false: "relative z-10",
            },
            /**
             * Neutral instead of brand-tinted (Tej, 2026-10-31: internal and
             * text-heavy pages are generic, consumer pages tinted). The brand
             * tab's steps in neutral: 50 % ink at rest, 75 % on hover where no
             * fill moves (segmented), primary ink when active, the active tab
             * on Toolbar's "on" fill (25 %). Tertiary ink (70 %) at rest was too
             * close to the selected tab's 100 % to tell them apart (Tej).
             */
            generic: {
                true: "text-surface-transparent-primary-50-inverted data-active:text-text-primary",
                false: "text-primary-ink-muted data-active:text-primary-contrast",
            },
            // Figma PillTab/Vertical (4745:8024): a square tile, icon over label, corner instead of pill.
            // The pill radius lives here, not in the base: until cn learned Drydock's names (src/lib/cn.ts,
            // 2026-11-01) a vertical `rounded-md` couldn't override `rounded-pill` (stylesheet order won).
            orientation: {
                horizontal: "rounded-pill",
                vertical: "flex-col",
            },
        },
        compoundVariants: [
            {
                generic: false,
                ownBackground: true,
                className: [
                    "hover:bg-surface-transparent-primary-action-10 hover:text-primary-contrast",
                    "data-hover:bg-surface-transparent-primary-action-10 data-hover:text-primary-contrast",
                    // The chosen tab: a see-through brand fill, so it steps up from whatever surface the bar is on, and
                    // `text-primary` on it, as the generic tab has (Tej, 2026-12-11: "you can't see the tabs because of
                    // the high elevation backgrounds"). It was `surface-primary-elevation-4` with `primary-contrast`,
                    // which vanished on an elevation-3 or -4 card. A segmented control and a SideNav keep it: each is opaque.
                    "data-active:bg-surface-transparent-primary-action-25 data-active:hover:bg-surface-transparent-primary-action-25",
                    "data-active:text-text-primary data-active:hover:text-text-primary data-active:data-hover:text-text-primary",
                    "pressed:bg-surface-transparent-primary-action-25 pressed:text-text-primary",
                    "data-active:pressed:bg-surface-transparent-primary-action-25 data-active:pressed:text-text-primary",
                ],
            },
            // SegmentedControl (Tej, 2026-10-14): hover paints NO fill, so
            // the sliding pill is the only filled segment and a hovered one
            // never reads as a second selection. The label and icon step up
            // from 50 to 75 instead — brighter, still short of selected.
            {
                generic: false,
                ownBackground: false,
                className: [
                    "hover:text-primary-ink-hover data-hover:text-primary-ink-hover",
                    "data-active:hover:text-primary-contrast data-active:data-hover:text-primary-contrast",
                    // Pressed: the ink one step past hover, and still no fill (his 2026-10-14 ruling holds). In light the
                    // hover ink is already the brand's deepest, so the step is `text-primary`; a chosen segment keeps its ink.
                    "pressed:text-text-primary data-active:pressed:text-primary-contrast",
                ],
            },
            {
                generic: true,
                ownBackground: true,
                className: [
                    "hover:bg-surface-transparent-primary-10-inverted hover:text-text-primary",
                    "data-hover:bg-surface-transparent-primary-10-inverted data-hover:text-text-primary",
                    "data-active:bg-surface-transparent-primary-25-inverted data-active:hover:bg-surface-transparent-primary-25-inverted",
                    "pressed:bg-surface-transparent-primary-25-inverted pressed:text-text-primary data-active:pressed:bg-surface-transparent-primary-25-inverted",
                ],
            },
            {
                generic: true,
                ownBackground: false,
                className: [
                    "hover:text-surface-transparent-primary-75-inverted data-hover:text-surface-transparent-primary-75-inverted",
                    "data-active:hover:text-text-primary data-active:data-hover:text-text-primary",
                    "pressed:text-text-primary",
                ],
            },
            // Horizontal: the declared height, and never narrower than tall, so a tab with no visible label is a circle.
            {orientation: "horizontal", size: "3xl", className: [controlHeight["3xl"], controlMinWidth["3xl"], "label-2xl"]},
            {orientation: "horizontal", size: "2xl", className: [controlHeight["2xl"], controlMinWidth["2xl"], "label-2xl"]},
            {orientation: "horizontal", size: "xl", className: [controlHeight.xl, controlMinWidth.xl, "label-2xl"]},
            {orientation: "horizontal", size: "lg", className: [controlHeight.lg, controlMinWidth.lg, "label-xl"]},
            {orientation: "horizontal", size: "md", className: [controlHeight.md, controlMinWidth.md, "label-md"]},
            {orientation: "horizontal", size: "sm", className: [controlHeight.sm, controlMinWidth.sm, "label-xs"]},
            {orientation: "horizontal", size: "xs", className: [controlHeight.xs, controlMinWidth.xs, "label-xs"]},
            {orientation: "horizontal", size: "2xs", className: [controlHeight["2xs"], controlMinWidth["2xs"], "label-xs"]},
            // Vertical tiles are their own squares, not on the scale; the sizes above Large take the Large tile.
            // ★ Their labels are Figma's PillTab/Vertical (24 / 20 / 16 / 12), not the horizontal pill's of the same
            // name: when 0.4.0 moved the pills' names down a step the tiles kept theirs and took the pills' smaller
            // labels (a Large tile drew 20, not 24) until Tej had them restored (2026-12-10, "Restore Figma's Sizes").
            {orientation: "vertical", size: ["lg", "xl", "2xl", "3xl"], className: "size-[124px] p-md gap-xs rounded-md label-2xl"},
            {orientation: "vertical", size: "md", className: "size-[100px] p-sm gap-xs rounded-sm label-xl"},
            {orientation: "vertical", size: "sm", className: "size-[86px] p-sm gap-2xs rounded-xs label-md"},
            // Figma PillTab/Vertical Size=XSmall (4954:1752): a 62 square like the other tiles (Tej, 2026-10-18).
            // Figma's `py-sm` is implicit: 16 icon + 2xs + 18 label = 38, centred in 62, leaves 12 above and below.
            {orientation: "vertical", size: ["xs", "2xs"], className: "size-[62px] px-xs gap-2xs rounded-xs label-xs"},
        ],
        defaultVariants: {
            size: "lg",
            stretch: false,
            ownBackground: true,
            generic: false,
            orientation: "horizontal",
        },
    },
)

export type PillTabVariantProps = VariantProps<typeof pillTabStyles>

/**
 * Phosphor icon sizes per tab size, each the icon of the old tab that maps to it: leading 40 at `2xl` (the old
 * Large), 32 at `lg` (the old Medium), 20 at `md` (the old Small), 16 at `sm` (the old Xs). A vertical tile keeps
 * Figma's 40 / 32 / 20 / 16: tiles are their own squares, not on the scale.
 */
export const pillTabIconSize: Record<PillTabSize, number> = {"3xl": 40, "2xl": 40, xl: 32, lg: 32, md: 20, sm: 16, xs: 16, "2xs": 14}
export const pillTabTrailingIconSize: Record<PillTabSize, number> = {"3xl": 28, "2xl": 28, xl: 24, lg: 24, md: 16, sm: 16, xs: 14, "2xs": 12}
export const pillTabTileIconSize: Record<PillTabSize, number> = {"3xl": 40, "2xl": 40, xl: 40, lg: 40, md: 32, sm: 20, xs: 16, "2xs": 16}

/** An active tab's side padding, where a collapsed one has none (see `labelOnlyWhenActive` below). */
const activePadding: Record<PillTabSize, string> = {
    "3xl": "data-active:px-md!",
    "2xl": "data-active:px-md!",
    xl: "data-active:px-md!",
    lg: "data-active:px-sm!",
    md: "data-active:px-sm!",
    sm: "data-active:px-sm!",
    xs: "data-active:px-sm!",
    "2xs": "data-active:px-xs!",
}

type Labelled = {children: ReactNode; "aria-label"?: string}
type IconOnly = {children?: undefined; "aria-label": string}

export type PillTabProps = Omit<ComponentProps<"button">, "value" | "children"> & {
    /** Identifies the tab; matches a `TabPanel` value. */
    value: TabValue
    /** Figma Size. Inside a bar defaults to the bar's size. */
    size?: PillTabSize | null
    /** Figma PillTab/Horizontal (pill, default) or PillTab/Vertical (square tile, icon over label). Inside a bar defaults to the bar's. */
    orientation?: "horizontal" | "vertical"
    icon?: Icon
    trailingIcon?: Icon
    iconWeight?: IconWeight
    /** Tooltip shown while the label is hidden. Defaults to the label / `aria-label`; `false` disables. */
    tooltip?: ReactNode | false
    /** Preferred side. Defaults to `bottom` for unlabelled controls. */
    tooltipSide?: TooltipSide
    /** A count after the label (Figma's count text): unread, items. Labelled pills only. */
    count?: ReactNode
} & (Labelled | IconOnly)

export const PillTab = forwardRef<HTMLButtonElement, PillTabProps>(
    ({value, size, orientation, icon: LeadingIcon, trailingIcon: TrailingIcon, iconWeight = "light", tooltip, tooltipSide = "bottom", count, className, children, ...props}, ref) => {
        const bar = useTabBar()
        const activeValue = useActiveTabValue()
        // The bar context is typed for the widest set (Classic Tab Bar has a
        // Display); a Pill Tab has no Display in Figma, so treat it as Large.
        // A Pill Tab tops out at `3xl` (a flush `3xl` Segmented Control); a Classic bar's Display clamps to `2xl`.
        const fromBar: PillTabSize | undefined = bar?.size === "display" ? "2xl" : bar?.size
        const resolvedSize: PillTabSize = size ?? fromBar ?? "lg"
        // PillTabBar/Vertical/InLine: a column of Horizontal pills.
        const inline = bar?.orientation === "vertical" && bar.layout === "inline"
        const vertical = (orientation ?? (inline ? "horizontal" : bar?.orientation) ?? "horizontal") === "vertical"
        const tileSize = resolvedSize
        // A vertical bar always shows its labels, tiles and pills alike.
        const labelOnlyWhenActive = !vertical && !inline && bar?.labels === "active"
        // A horizontal Pill Tab Bar paints and moves the active pill itself, and plays the label in and out (pillMotion.tsx).
        const pill = bar?.pill === true && !vertical && !inline
        // Pull the folded label back over the tab's own gap — sm and xs use 2xs.
        const gapClass = resolvedSize === "sm" || resolvedSize === "xs" ? "-ml-2xs" : "-ml-xs"
        // The label is hidden for icon-only tabs, and for collapsed tabs in a labels="active" bar.
        const hiddenLabel = children == null ? props["aria-label"] : labelOnlyWhenActive ? children : undefined
        const tooltipContent = tooltip === false ? undefined : (tooltip ?? hiddenLabel)
        const tab = (
            <BaseTabs.Tab
                ref={ref}
                value={value}
                className={cn(
                    pillTabStyles({size: tileSize, stretch: bar?.stretch ?? false, ownBackground: !bar?.indicator, generic: bar?.generic ?? false, orientation: vertical ? "vertical" : "horizontal"}),
                    inline && "w-full justify-start",
                    // With a declared height, padding no longer makes the circle: a tab with no label showing drops
                    // its side padding and its minimum width (= height) does. A collapsed tab gets its padding back
                    // as it opens. ★ Only a lone icon: an icon + trailing caret (a menu tool) keeps its padding, or
                    // the pair runs edge to edge in the hover fill (Dock's editor toolbar, Tej 2026-11-06).
                    !vertical && children == null && !TrailingIcon && "px-0!",
                    labelOnlyWhenActive && ["px-0!", !pill && "transition-[color,background-color,border-color,box-shadow,opacity,padding]", activePadding[resolvedSize]],
                    // The bar's pill is the active fill, so the active tab paints none, hovered or not; it is
                    // positioned so the pill (behind it in the list) stays behind it and a fading label can sit in it.
                    pill && "relative data-active:bg-transparent data-active:hover:bg-transparent data-active:data-hover:bg-transparent data-active:pressed:bg-transparent",
                    className,
                )}
                {...props}
            >
                {LeadingIcon && (
                    <LeadingIcon
                        data-pill-icon=""
                        size={vertical ? pillTabTileIconSize[tileSize] : pillTabIconSize[tileSize]}
                        weight={iconWeight}
                        className={cn(
                            "shrink-0",
                            // Never shorter than a line of label text, so icon-only tabs match labeled ones (Small: 48).
                            !vertical && "min-h-[1lh]",
                            !vertical && !pill && "transition-[min-width] duration-300 ease-in-out",
                            // …and as wide as that line while no label is visible, so an icon-only tab is a circle.
                            !vertical && (children == null ? "min-w-[1lh]" : labelOnlyWhenActive ? "min-w-[1lh] group-data-active:min-w-auto" : undefined),
                        )}
                    />
                )}
                {children != null &&
                    (labelOnlyWhenActive ? (
                        // Collapsed to a 0fr column (and pulled back over the gap) until active, then unfolds.
                        <span
                            data-pill-label=""
                            className={cn(
                                "grid grid-cols-[0fr] opacity-0",
                                // In a Pill Tab Bar the layout changes at once and the bar plays the move (pillMotion.tsx).
                                !pill && "transition-[grid-template-columns,margin,opacity] duration-300 ease-in-out",
                                "group-data-active:grid-cols-[1fr] group-data-active:opacity-100 group-data-active:ml-0",
                                gapClass,
                            )}
                        >
                            <span className="min-w-0 overflow-hidden">{children}</span>
                        </span>
                    ) : (
                        // With a count in a full-width pill the label takes the room between, so counts line up.
                        <span className={cn(count != null && !vertical && inline && "min-w-0 flex-1 truncate text-left")}>{children}</span>
                    ))}
                {count != null && children != null && !vertical && <span className="shrink-0 tabular-nums opacity-70">{count}</span>}
                {TrailingIcon && !vertical && <TrailingIcon size={pillTabTrailingIconSize[resolvedSize]} weight={iconWeight} />}
            </BaseTabs.Tab>
        )
        if (tooltipContent == null) return tab
        return (
            <Tooltip content={tooltipContent} side={tooltipSide} disabled={labelOnlyWhenActive && children != null && activeValue === value}>
                {tab}
            </Tooltip>
        )
    },
)
PillTab.displayName = "PillTab"
