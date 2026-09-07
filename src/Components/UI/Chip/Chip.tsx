import {type ComponentProps, createContext, forwardRef, useContext} from 'react'
import * as Toggle from '@radix-ui/react-toggle'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * Chip — mirrors the Figma `Chip` component set 1:1
 * (State × Size × Disabled).
 *
 * A chip is a toggle: Default ⇄ Selected. Figma states map to
 * `data-state="off" | "on"` (Radix Toggle) plus `:hover`, so
 * Hover / SelectedHover need no extra props.
 *
 * Sizes (Figma → code): Large → `lg`, Medium → `md`, Small → `sm`.
 * Labels use the Header Medium text styles (`header-lg-medium` …), on
 * purpose — chips read as headings, not as button labels. Corners are
 * always pill. Icon sizes: 28 / 24 / 16.
 *
 * Inside a `FilterRow` the chip becomes a `ToggleGroup.Item` (roving
 * focus, single or multiple selection) and inherits the row's size.
 */
export const chipStyles = cva(
    [
        "group inline-flex shrink-0 items-center justify-center whitespace-nowrap cursor-pointer select-none",
        "rounded-pill border border-stroke-primary bg-transparent text-primary-action",
        "transition-all duration-300",
        "hover:bg-surface-transparent-primary-action-10-inverted",
        "data-[state=on]:border-transparent data-[state=on]:bg-primary-action data-[state=on]:text-text-on-primary",
        "data-[state=on]:hover:bg-primary-action data-[state=on]:hover:overlay-surface-transparent-10",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action",
        "disabled:opacity-40 disabled:pointer-events-none",
    ],
    {
        variants: {
            size: {
                lg: "p-md gap-xs header-lg-medium",
                md: "p-sm gap-2xs header-md-medium",
                sm: "p-sm gap-2xs header-sm-medium",
            },
            elevated: {
                true: "mist-shadow-md",
                false: "",
            },
        },
        defaultVariants: {
            size: "md",
            elevated: false,
        },
    }
)

export type ChipVariantProps = VariantProps<typeof chipStyles>
export type ChipSize = NonNullable<ChipVariantProps["size"]>

/** Phosphor icon size per chip size (Figma: 28 / 24 / 16). */
export const chipIconSize: Record<ChipSize, number> = {lg: 28, md: 24, sm: 16}

/** Settings a `FilterRow` hands to the chips it contains. */
export type FilterRowContextValue = {
    size: ChipSize
    dismissible: boolean
    elevated: boolean
}

export const FilterRowContext = createContext<FilterRowContextValue | null>(null)

export type ChipProps = Omit<ComponentProps<"button">, "value"> & {
    /** Figma Size — Large / Medium / Small. Inside a `FilterRow` defaults to the row's size. */
    size?: ChipSize | null
    /** Controlled selection (standalone chips). */
    selected?: boolean
    /** Initial selection for uncontrolled standalone chips. */
    defaultSelected?: boolean
    onSelectedChange?: (selected: boolean) => void
    /** Identity inside a `FilterRow`. Falls back to the text content. */
    value?: string
    /** Show a trailing × while selected (replaces `trailingIcon`). `FilterRow` turns this on. */
    dismissible?: boolean
    /** Mist shadow + backdrop blur, for chips floating over content. `FilterRow` turns this on. */
    elevated?: boolean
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
            leadingIcon: LeadingIcon,
            trailingIcon: TrailingIcon,
            iconWeight = "regular",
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
        const classes = cn(chipStyles({size: resolvedSize, elevated: isElevated}), className)

        const content = (
            <>
                {LeadingIcon && <LeadingIcon size={iconSize} weight={iconWeight} />}
                {children}
                {TrailingIcon && (
                    <TrailingIcon size={iconSize} weight={iconWeight} className={canDismiss ? "group-data-[state=on]:hidden" : undefined} />
                )}
                {canDismiss && <XIcon size={iconSize} weight={iconWeight} className="hidden group-data-[state=on]:block" aria-hidden />}
            </>
        )

        if (row) {
            return (
                <ToggleGroup.Item ref={ref} value={value ?? String(children)} className={classes} {...props}>
                    {content}
                </ToggleGroup.Item>
            )
        }

        return (
            <Toggle.Root
                ref={ref}
                pressed={selected}
                defaultPressed={defaultSelected}
                onPressedChange={onSelectedChange}
                className={classes}
                {...props}
            >
                {content}
            </Toggle.Root>
        )
    },
)

Chip.displayName = "Chip"
