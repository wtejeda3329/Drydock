import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {controlHeight} from '../../../lib/controlSize'
import {type ClassicTabSize, type TabValue, useTabBar} from './Tabs'

/**
 * ClassicTab — mirrors the Figma `ClassicTab` set 1:1 (State × Size).
 *
 * The underlined text tab. Vertical padding is the `density-md` token (so the
 * bar breathes with density); there is no horizontal padding — the bar
 * spaces tabs with its gap. Default is `text-tertiary`, hover and active are
 * `text-primary`, and the active tab draws a 2px underline as a
 * pseudo-element so every state is the same height (Figma 56 / 62 / 68 / 86).
 * Inside a `ClassicTabBar` the bar's sliding indicator draws the underline
 * instead. Optional leading / trailing icons: 16 / 20 / 24 / 24.
 *
 * **Display** (Figma Size=Display, node 4892:26916) is not a bigger Large.
 * Two things change: the label is the DISPLAY typeface at `display-3xl-bold`
 * instead of Brand Label Text, and the selected underline is the **Brand
 * Gradient** — `gradient-brand`, the same secondary-accent → tertiary-action
 * → splash-1 → primary-action ramp the brand uses elsewhere — rather than a
 * flat `primary-action`. It is the tab for a page's own title row, not for
 * navigation inside a panel.
 */
export const classicTabStyles = cva(
    [
        "group relative inline-flex items-center justify-center whitespace-nowrap cursor-pointer select-none",
        "text-text-tertiary transition-colors duration-300",
        "after:absolute after:inset-x-0 after:bottom-0 after:h-0 after:border-b-2 after:border-transparent after:transition-colors after:duration-300",
        "hover:text-text-primary",
        "data-active:text-text-primary",
        // Pressed (src/styles/base.css): the ink is already at the top on hover, so the step past it is a faint
        // underline, half the chosen one's strength, while held. A tab never moves. A nav link has none (`nav`).
        "pressable pressed:duration-100 pressed:after:duration-100 pressed:text-text-primary",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-ink focus-visible:rounded-xs",
        "data-disabled:opacity-40 data-disabled:pointer-events-none",
    ],
    {
        variants: {
            // ★ Heights on the control scale (src/lib/controlSize.ts, Tej 2026-10-31), underline included. Each step
            // keeps the look of the old tab that maps to it (docs/size-scale-migration.md): `lg` is the old Small (56),
            // `xl` the old Medium (62), `2xl` the old Large (68), `display` the old Display (74), now `3xl` tall.
            size: {
                // The one size that leaves Brand Label Text for the display face.
                display: [controlHeight["3xl"], "gap-2xs display-3xl-bold"],
                "3xl": [controlHeight["3xl"], "gap-2xs label-2xl"],
                "2xl": [controlHeight["2xl"], "gap-2xs label-2xl"],
                xl: [controlHeight.xl, "gap-2xs label-xl"],
                lg: [controlHeight.lg, "gap-2xs label-md"],
                md: [controlHeight.md, "gap-2xs label-md"],
                sm: [controlHeight.sm, "gap-2xs label-md"],
            },
            /** False inside a bar whose sliding indicator draws the underline instead. */
            ownUnderline: {
                true: "",
                false: "",
            },
            /** The underline's colour: the brand's, or `text-primary` (Tej, 2026-10-31). */
            generic: {
                true: "",
                false: "",
            },
            /**
             * A nav link (TopNav, the nav drawer), not a tab: held, it shows the chosen link's look a moment early, its
             * ink and no underline, so letting go changes nothing (Tej, 2026-12-11, "Native Tab-Bar Feel").
             */
            nav: {
                true: "no-touch-callout",
                false: "",
            },
        },
        compoundVariants: [
            {ownUnderline: true, generic: false, className: "data-active:after:border-primary-action"},
            {ownUnderline: true, generic: true, className: "data-active:after:border-text-primary"},
            {nav: false, generic: false, className: "pressed:after:border-surface-transparent-primary-action-50"},
            {nav: false, generic: true, className: "pressed:after:border-surface-transparent-primary-50-inverted"},
            {ownUnderline: true, generic: false, className: "data-active:pressed:after:border-primary-action"},
            {ownUnderline: true, generic: true, className: "data-active:pressed:after:border-text-primary"},
            // No underline of its own (a bar's sliding one, TopNav, the nav drawer): the chosen one shows none pressed.
            {ownUnderline: false, className: "data-active:pressed:after:border-transparent"},
            {
                // Display's underline is the Brand Gradient, so it is a 2px
                // background rather than a border — a border cannot carry a
                // gradient.
                //
                // `border-b-0` is load-bearing. The rest of the set draws the
                // underline as a 2px BORDER on a zero-height box; keeping that
                // border here while setting `h-[2px]` would leave the padding
                // box zero-height under `box-sizing: border-box`, and a
                // gradient paints into the padding box, so it renders nothing
                // at all (a background COLOUR would still show, which is what
                // makes this one confusing to debug). Dropping the border
                // makes the 2px real content. The height is unchanged either
                // way, so the tab still measures the same in every state.
                size: "display",
                ownUnderline: true,
                generic: false,
                // ⚠️ `gradient-brand-x` — see the note in ClassicTabBar.
                className: "data-active:after:h-[2px] data-active:after:border-b-0 data-active:after:gradient-brand-x",
            },
        ],
        defaultVariants: {size: "sm", ownUnderline: true, generic: false, nav: false},
    },
)

export type ClassicTabVariantProps = VariantProps<typeof classicTabStyles>

/** Phosphor icon size per tab size (Figma: 24 / 24 / 20 / 16). */
export const classicTabIconSize: Record<ClassicTabSize, number> = {display: 24, "3xl": 24, "2xl": 24, xl: 20, lg: 16, md: 16, sm: 16}

export type ClassicTabProps = Omit<ComponentProps<"button">, "value"> & {
    /** Identifies the tab; matches a `TabPanel` value. */
    value: TabValue
    /** Figma Size. Inside a bar defaults to the bar's size. */
    size?: ClassicTabSize | null
    /** A neutral underline instead of the brand's. Inside a bar defaults to the bar's. */
    generic?: boolean
    icon?: Icon
    trailingIcon?: Icon
    iconWeight?: IconWeight
    children: ReactNode
}

export const ClassicTab = forwardRef<HTMLButtonElement, ClassicTabProps>(
    ({value, size, generic, icon: LeadingIcon, trailingIcon: TrailingIcon, iconWeight = "light", className, children, ...props}, ref) => {
        const bar = useTabBar()
        // The bar context is typed for the widest set (Pill Tab Bar has an Xs);
        // Classic has no Xs in Figma, so treat it as Small.
        const fromBar = bar?.size === "xs" || bar?.size === "2xs" ? "sm" : bar?.size
        const resolvedSize: ClassicTabSize = size ?? fromBar ?? "sm"
        const iconSize = classicTabIconSize[resolvedSize]
        return (
            <BaseTabs.Tab ref={ref} value={value} className={cn(classicTabStyles({size: resolvedSize, ownUnderline: !bar?.indicator, generic: generic ?? bar?.generic ?? false}), className)} {...props}>
                {LeadingIcon && <LeadingIcon size={iconSize} weight={iconWeight} />}
                {children}
                {TrailingIcon && <TrailingIcon size={iconSize} weight={iconWeight} />}
            </BaseTabs.Tab>
        )
    },
)
ClassicTab.displayName = "ClassicTab"
