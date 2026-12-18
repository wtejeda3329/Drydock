import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Progress} from '@base-ui/react/progress'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * ProgressBar — how far along a task is: an upload, an import, a step through a long job. Code-first (2026-12-18): no
 * Figma set yet, so its `Matrix` story is the reference until there is one.
 *
 * Built on Base UI Progress: a `role="progressbar"` with `aria-valuenow`, `aria-valuetext` from `format`, and its label
 * through `aria-labelledby`. `value={null}` is indeterminate (a task whose length isn't known): Base UI leaves out
 * `aria-valuenow`, and a short bar sweeps along the track (`progress-sweep`, src/styles/base.css), held still and
 * filling the track at half strength under reduced motion.
 *
 * The track and fill are the Slider's: a pill on `surface-transparent-primary-action-25` filled in `primary-action`
 * (`generic`: `-neutral-25` and the inverted surface). It has no hover: nothing on it is interactive.
 */
export const progressTrackStyles = cva(["relative w-full overflow-hidden rounded-pill"], {
    variants: {
        size: {
            sm: "h-[4px]",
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

export const progressIndicatorStyles = cva(
    [
        "h-full rounded-pill transition-[width] duration-300 ease-out motion-reduce:transition-none",
        // Indeterminate: a third of the track sweeping across it; still, and the whole track at half strength, under reduced motion.
        "data-indeterminate:w-1/3 data-indeterminate:progress-sweep motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-none motion-reduce:data-indeterminate:opacity-50",
    ],
    {
        variants: {
            generic: {
                false: "bg-primary-action",
                true: "bg-surface-elevation-0-inverted",
            },
        },
        defaultVariants: {generic: false},
    },
)

export type ProgressBarVariantProps = VariantProps<typeof progressTrackStyles>
export type ProgressBarSize = NonNullable<ProgressBarVariantProps["size"]>

const labelType: Record<ProgressBarSize, string> = {sm: "body-xs-medium", md: "body-sm-medium", lg: "body-md-medium"}
const valueType: Record<ProgressBarSize, string> = {sm: "body-xs", md: "body-sm", lg: "body-md"}

export type ProgressBarProps = Omit<ComponentProps<"div">, "children"> & {
    /** How far along, from `min` to `max`. `null` when the length isn't known (indeterminate). */
    value: number | null
    min?: number
    max?: number
    /** The visible label, over the track at its start. Without one, give `aria-label`. */
    label?: ReactNode
    /** Show the value over the track at its end, formatted by `format`. Default true when there's a `label`. */
    showValue?: boolean
    /** How the value is written, there and to a screen reader. Default a percentage of the way from `min` to `max`. */
    format?: Intl.NumberFormatOptions
    /** The value as shown beside the label, when the number alone doesn't say it ("3 of 12"). Default the `format`ted number. */
    formatValue?: (formattedValue: string, value: number) => ReactNode
    /** What a screen reader says for the value, when the number alone doesn't say it ("3 of 12 files"). */
    getAriaValueText?: (formattedValue: string, value: number | null) => string
    /** Track height: Small 4, Medium 6, Large 8. */
    size?: ProgressBarSize
    /** Neutral, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
}

export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
    ({value, min = 0, max = 100, label, showValue, format, formatValue, getAriaValueText, size = "md", generic = false, className, ...props}, ref) => {
        const withValue = (showValue ?? Boolean(label)) && value !== null
        return (
            <Progress.Root
                ref={ref}
                value={value}
                min={min}
                max={max}
                format={format}
                getAriaValueText={getAriaValueText}
                className={cn("flex w-full flex-col gap-density-xs", className)}
                {...props}
            >
                {(label || withValue) && (
                    <div className="flex items-baseline justify-between gap-sm">
                        {label ? <Progress.Label className={cn(labelType[size], "text-text-primary")}>{label}</Progress.Label> : <span />}
                        {withValue && (
                            <Progress.Value className={cn(valueType[size], "tabular-nums text-text-secondary")}>
                                {formatValue ? (formatted, current) => formatValue(formatted ?? "", current ?? min) : undefined}
                            </Progress.Value>
                        )}
                    </div>
                )}
                <Progress.Track className={progressTrackStyles({size, generic})}>
                    <Progress.Indicator className={progressIndicatorStyles({generic})} />
                </Progress.Track>
            </Progress.Root>
        )
    },
)
ProgressBar.displayName = "ProgressBar"
