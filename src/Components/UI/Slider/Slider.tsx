import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Slider as BaseSlider} from '@base-ui/react/slider'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {invalidProps} from '../../../lib/invalidProps'

/**
 * Slider — a value, or a range, picked along a track. Code-first (2026-12-18): no Figma set yet, so its `Matrix` story
 * is the reference until there is one.
 *
 * Built on Base UI Slider: each thumb is a real `<input type="range">` (so it has the slider role, `aria-valuenow`,
 * `aria-valuetext` from `format`, and form support through `name`), arrows step by `step`, Shift + arrow or Page Up /
 * Down by `largeStep`, Home / End jump to the ends, and a press anywhere on the track moves the nearest thumb there.
 *
 * The track is a pill on `surface-transparent-primary-action-25` (`generic`: `-neutral-25`) with the chosen part in
 * `primary-action` (`generic`: the inverted surface, as a generic Toggle's "on"). The thumb is a disc in the ink that
 * reads on that fill (`text-on-primary`) ringed in the fill, so it reads in every brand, DeadByte's white included.
 * Hover lights a halo around the thumb (`-25`), and holding it or dragging deepens it one rung (`-50`): the held look.
 * Under a finger the track's hit area is 44 tall (`pointer-coarse:min-h-11`).
 */
export const sliderControlStyles = cva(
    ["relative flex w-full touch-none select-none items-center pointer-coarse:min-h-11", "data-disabled:cursor-not-allowed"],
    {
        variants: {
            size: {
                md: "min-h-[20px]",
                lg: "min-h-[24px]",
            },
        },
        defaultVariants: {size: "md"},
    },
)

export const sliderTrackStyles = cva(["relative w-full rounded-pill"], {
    variants: {
        size: {
            md: "h-[6px]",
            lg: "h-[8px]",
        },
        generic: {
            false: "bg-surface-transparent-primary-action-25",
            true: "bg-surface-transparent-neutral-25",
        },
    },
    defaultVariants: {size: "md", generic: false},
})

// Invalid (a Base UI Field's check, or the Slider's own `invalid`) turns the chosen part and the thumb's ring red, as
// Checkbox, Radio and Toggle turn their glyph and label: the label says it too.
export const sliderIndicatorStyles = cva(["rounded-pill group-data-invalid/slider:bg-status-error"], {
    variants: {
        generic: {
            false: "bg-primary-action",
            true: "bg-surface-elevation-0-inverted",
        },
    },
    defaultVariants: {generic: false},
})

export const sliderThumbStyles = cva(
    [
        "group/thumb relative rounded-pill border-2 outline-none cursor-grab data-dragging:cursor-grabbing",
        // The halo: a ring of the brand's wash around the disc, faded in on hover and one rung deeper while held.
        "before:absolute before:-inset-xs before:rounded-pill before:opacity-0 before:transition-opacity before:duration-300",
        "hover:before:opacity-100 data-dragging:before:opacity-100 pressed:before:opacity-100",
        "has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-ink",
        "data-disabled:cursor-not-allowed data-disabled:before:hidden",
        "group-data-invalid/slider:border-status-error",
    ],
    {
        variants: {
            size: {
                md: "size-[20px]",
                lg: "size-[24px]",
            },
            generic: {
                false: [
                    "bg-text-on-primary border-primary-action",
                    "before:bg-surface-transparent-primary-action-25 data-dragging:before:bg-surface-transparent-primary-action-50 pressed:before:bg-surface-transparent-primary-action-50",
                ],
                true: [
                    "bg-text-primary-inverted border-surface-elevation-0-inverted",
                    "before:bg-surface-transparent-neutral-25 data-dragging:before:bg-surface-transparent-neutral-50 pressed:before:bg-surface-transparent-neutral-50",
                ],
            },
        },
        defaultVariants: {size: "md", generic: false},
    },
)

export type SliderVariantProps = VariantProps<typeof sliderTrackStyles>
export type SliderSize = NonNullable<SliderVariantProps["size"]>

/** The label and the value above the track: Medium is Body sm, Large is Body md, as Toggle's labels step. */
const labelType: Record<SliderSize, string> = {md: "body-sm-medium", lg: "body-md-medium"}
const valueType: Record<SliderSize, string> = {md: "body-sm", lg: "body-md"}

type SliderValue = number | readonly number[]

export type SliderProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "dir"> & {
    /** The value (controlled). A number for one thumb, an array of two for a range. */
    value?: SliderValue
    /** The starting value (uncontrolled). A number for one thumb, an array of two for a range. */
    defaultValue?: SliderValue
    /** Every change while the thumb moves. */
    onValueChange?: (value: SliderValue) => void
    /** Once, when the thumb is let go (or a key has moved it): the moment to save. */
    onValueCommitted?: (value: SliderValue) => void
    min?: number
    max?: number
    /** The step the arrow keys and the drag move by. Default 1. */
    step?: number
    /** The step Shift + arrow and Page Up / Down move by. Default 10. */
    largeStep?: number
    /** The visible label, over the track at its start. Without one, give `aria-label` (or `thumbLabels` for a range). */
    label?: ReactNode
    /** Show the value over the track at its end, formatted by `format`. Default true when there's a `label`. */
    showValue?: boolean
    /** How the value is written, there and to a screen reader: `{style: "percent"}`, `{style: "currency", currency: "USD"}`. */
    format?: Intl.NumberFormatOptions
    /** Medium (a 20 thumb on a 6 track) or Large (24 on 8). */
    size?: SliderSize
    /** Neutral, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    disabled?: boolean
    /** Failed a form's check. Inside a Base UI `Field`, its own validity does it. */
    invalid?: boolean
    /** Form field name (one hidden input per thumb). */
    name?: string
    /** Each thumb's accessible name for a range ("Minimum price", "Maximum price"). */
    thumbLabels?: readonly string[]
}

export const Slider = forwardRef<HTMLDivElement, SliderProps>(
    (
        {
            value,
            defaultValue,
            onValueChange,
            onValueCommitted,
            min = 0,
            max = 100,
            step = 1,
            largeStep = 10,
            label,
            showValue,
            format,
            size = "md",
            generic = false,
            disabled,
            invalid,
            name,
            thumbLabels,
            className,
            "aria-label": ariaLabel,
            "aria-labelledby": ariaLabelledBy,
            ...props
        },
        ref,
    ) => {
        // A number is one thumb; an array is a thumb per value (a range is two).
        const start = value ?? defaultValue
        const thumbs = Array.isArray(start) ? start.length : 1
        const withValue = showValue ?? Boolean(label)
        return (
            <BaseSlider.Root
                ref={ref}
                {...invalidProps(invalid)}
                value={value as number | number[] | undefined}
                defaultValue={defaultValue as number | number[] | undefined}
                onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
                onValueCommitted={onValueCommitted ? (next) => onValueCommitted(next) : undefined}
                min={min}
                max={max}
                step={step}
                largeStep={largeStep}
                format={format}
                disabled={disabled}
                name={name}
                thumbAlignment="edge"
                // Said on the group as well as each thumb, so its label and value read as disabled (they fade with it).
                aria-disabled={disabled || undefined}
                className={cn("group/slider flex w-full flex-col gap-density-xs data-disabled:opacity-40", className)}
                {...props}
            >
                {(label || withValue) && (
                    <div className="flex items-baseline justify-between gap-sm">
                        {label ? <BaseSlider.Label className={cn(labelType[size], "text-text-primary group-data-invalid/slider:text-status-error")}>{label}</BaseSlider.Label> : <span />}
                        {withValue && <BaseSlider.Value className={cn(valueType[size], "tabular-nums text-text-secondary")} />}
                    </div>
                )}
                <BaseSlider.Control className={sliderControlStyles({size})}>
                    <BaseSlider.Track className={sliderTrackStyles({size, generic})}>
                        <BaseSlider.Indicator className={sliderIndicatorStyles({generic})} />
                        {Array.from({length: thumbs}, (_, index) => (
                            <BaseSlider.Thumb
                                key={index}
                                index={thumbs > 1 ? index : undefined}
                                aria-label={thumbLabels?.[index] ?? (label ? undefined : ariaLabel)}
                                aria-labelledby={label ? undefined : ariaLabelledBy}
                                className={sliderThumbStyles({size, generic})}
                            />
                        ))}
                    </BaseSlider.Track>
                </BaseSlider.Control>
            </BaseSlider.Root>
        )
    },
)
Slider.displayName = "Slider"
