import {type ComponentProps, createContext, forwardRef, useContext} from 'react'
import {Toggle} from '@base-ui/react/toggle'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {controlHeight} from '../../../lib/controlSize'

/**
 * Chip — mirrors the Figma `Chip` component set 1:1
 * (State × Size × Disabled).
 *
 * A chip is a toggle: Default ⇄ Selected. Figma states map to Base UI's
 * `data-pressed` attribute plus `:hover`, so Hover / SelectedHover need no
 * extra props.
 *
 * Sizes (Figma → code): Large → `lg`, Medium → `md`, Small → `sm`, Xs → `xs`.
 * Labels use the Header Medium text styles (`header-2xl-medium` …), on
 * purpose — chips read as headings, not as button labels. Corners are
 * always pill. Leading and trailing icons share one size per chip size:
 * 28 / 24 / 18 / 14 (Figma 2026-09-08: Xs added, Small's vertical padding
 * tightened to `xs`).
 *
 * Inside a `FilterRow` (a Base UI ToggleGroup) the same Toggle reads its
 * pressed state from the group by `value`, gains roving focus, and inherits
 * the row's size.
 */
export const chipStyles = cva(
    [
        "group inline-flex shrink-0 items-center justify-center whitespace-nowrap cursor-pointer select-none",
        "rounded-pill border bg-transparent",
        // A list, never `all`, and `--dd-overlay` in it, so an overlay fades (src/styles/base.css): Chromium leaves a
        // registered colour out of `all`, and under `all` Safari moves `background-image` in one jump.
        "transition-[color,background-color,border-color,outline-color,border-radius,box-shadow,opacity,scale,--dd-overlay] duration-300",
        // Pressed (src/styles/base.css): one rung past hover and a 3 % press-in. Base UI's `data-pressed` is SELECTED here.
        // A selected chip held keeps its hover fill (it is "on", and the deeper fill took its label under 4.5:1), and an
        // unselected one's brand ink steps up to `text-primary` (Tej, 2026-12-11, "Keep Text Readable").
        "pressable pressed:duration-100 pressed:scale-97",
        // Reduced motion: the press-in still shows, at once (src/styles/base.css).
        "motion-reduce:transition-[color,background-color,border-color,border-radius,box-shadow,opacity,--dd-overlay]",
        "data-pressed:border-transparent",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
        "disabled:opacity-40 disabled:pointer-events-none data-disabled:opacity-40 data-disabled:pointer-events-none",
    ],
    {
        variants: {
            // ★ Heights on the control scale (src/lib/controlSize.ts, Tej 2026-10-31), as tall as the buttons, tabs
            // and fields of the same size. They were 70 / 56 / 42 / 28; each step keeps the look of the old chip that
            // maps to it (docs/size-scale-migration.md): `2xl` the old Large, `lg` the old Medium, `sm` and `xs` the
            // old Small and Xs; `md` and `xl` fill in between.
            size: {
                "2xl": [controlHeight["2xl"], "px-md gap-xs header-2xl-medium"],
                xl: [controlHeight.xl, "px-md gap-xs header-2xl-medium"],
                lg: [controlHeight.lg, "px-sm gap-2xs header-xl-medium"],
                md: [controlHeight.md, "px-sm gap-2xs header-xl-medium"],
                sm: [controlHeight.sm, "px-sm gap-2xs header-md-medium"],
                xs: [controlHeight.xs, "px-sm gap-2xs header-xs-medium"],
            },
            elevated: {
                true: "mist-shadow-md",
                false: "",
            },
            /**
             * Neutral instead of brand-tinted (Tej, 2026-10-31: internal and text-heavy pages are generic). Toolbar's
             * generic look: a neutral outline and secondary ink at rest, a 10 % neutral fill on hover, and selected
             * on the 25 % "on" fill in primary ink, as a pressed toolbar toggle or an active generic tab.
             */
            generic: {
                false: [
                    "border-stroke-primary text-primary-ink hover:bg-surface-transparent-primary-action-10-inverted pressed:bg-surface-transparent-primary-action-25-inverted pressed:text-text-primary",
                    "data-pressed:bg-primary-action data-pressed:text-text-on-primary data-pressed:hover:bg-primary-action data-pressed:hover:overlay-surface-transparent-10",
                    "data-pressed:pressed:bg-primary-action data-pressed:pressed:overlay-surface-transparent-10 data-pressed:pressed:text-text-on-primary",
                ],
                true: [
                    "border-stroke-neutral-primary text-text-secondary hover:bg-surface-transparent-primary-10-inverted hover:text-text-primary",
                    "pressed:bg-surface-transparent-primary-25-inverted pressed:text-text-primary",
                    "data-pressed:bg-surface-transparent-primary-25-inverted data-pressed:text-text-primary data-pressed:hover:bg-surface-transparent-primary-25-inverted",
                    "data-pressed:pressed:bg-surface-transparent-primary-25-inverted",
                ],
            },
        },
        defaultVariants: {
            generic: false,
            size: "md",
            elevated: false,
        },
    }
)

export type ChipVariantProps = VariantProps<typeof chipStyles>
export type ChipSize = NonNullable<ChipVariantProps["size"]>

/** Phosphor icon size per chip size — leading and trailing alike (Figma: 28 / 24 / 18 / 14). */
export const chipIconSize: Record<ChipSize, number> = {"2xl": 28, xl: 24, lg: 24, md: 20, sm: 18, xs: 14}

/** Settings a `FilterRow` hands to the chips it contains. */
export type FilterRowContextValue = {
    size: ChipSize
    dismissible: boolean
    elevated: boolean
    generic?: boolean
}

export const FilterRowContext = createContext<FilterRowContextValue | null>(null)

export type ChipProps = Omit<ComponentProps<"button">, "value"> & {
    /** Figma Size — Large / Medium / Small / Xs. Inside a `FilterRow` defaults to the row's size. */
    size?: ChipSize | null
    /** Controlled selection (standalone chips). */
    selected?: boolean
    /** Initial selection for uncontrolled standalone chips. */
    defaultSelected?: boolean
    onSelectedChange?: (selected: boolean) => void
    /** Identity inside a `FilterRow`. Falls back to the label when it is a plain string. */
    value?: string
    /** Show a trailing × while selected (replaces `trailingIcon`). `FilterRow` turns this on. */
    dismissible?: boolean
    /** Mist shadow + backdrop blur, for chips floating over content. `FilterRow` turns this on. */
    elevated?: boolean
    /** Neutral instead of brand-tinted, for internal tools and text-heavy pages. Inside a `FilterRow` defaults to the row's. */
    generic?: boolean
    leadingIcon?: Icon
    trailingIcon?: Icon
    iconWeight?: IconWeight
}

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(
    (
        {
            size,
            selected,
            defaultSelected,
            onSelectedChange,
            value,
            dismissible,
            elevated,
            generic,
            leadingIcon: LeadingIcon,
            trailingIcon: TrailingIcon,
            iconWeight = "light",
            className,
            children,
            ...props
        },
        ref,
    ) => {
        const row = useContext(FilterRowContext)
        const resolvedSize = size ?? row?.size ?? "md"
        const canDismiss = dismissible ?? row?.dismissible ?? false
        const isElevated = elevated ?? row?.elevated ?? false
        const iconSize = chipIconSize[resolvedSize]
        const isGeneric = generic ?? row?.generic ?? false
        const classes = cn(chipStyles({size: resolvedSize, elevated: isElevated, generic: isGeneric}), className)

        const content = (
            <>
                {LeadingIcon && <LeadingIcon size={iconSize} weight={iconWeight} />}
                {children}
                {TrailingIcon && (
                    <TrailingIcon size={iconSize} weight={iconWeight} className={canDismiss ? "group-data-pressed:hidden" : undefined} />
                )}
                {canDismiss && <XIcon size={iconSize} weight={iconWeight} className="hidden group-data-pressed:block" aria-hidden />}
            </>
        )

        return (
            <Toggle
                ref={ref}
                value={value ?? (typeof children === "string" ? children : undefined)}
                pressed={selected}
                defaultPressed={defaultSelected}
                onPressedChange={onSelectedChange ? (pressed) => onSelectedChange(pressed) : undefined}
                className={classes}
                {...props}
            >
                {content}
            </Toggle>
        )
    },
)

Chip.displayName = "Chip"
