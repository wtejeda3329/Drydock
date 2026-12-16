import {type ComponentProps, type CSSProperties, forwardRef, type ReactNode} from 'react'
import {SpinnerGapIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {CJLightsInline} from '../../Brand/CJLights/CJLightsInline'

/**
 * Loader — the Figma Loading page's `Loader` (292 × 77, node 4531:19388):
 * a SpinnerGap at 32 in `primary-ink` with an optional `label`
 * (`header-md-medium`, "Transaction in Progress") and `caption` (`body-sm`
 * `text-secondary`, "Please don't close this window until it finishes.")
 * stacked flush under it — no gap, the line heights do the spacing. On the
 * CombJelly brand the spinner becomes the CJ Lights strip — the same swap
 * `Button` makes while `loading`, driven by the `.dd-loader-default` /
 * `.dd-loader-cj` brand rules in `drydock.css`.
 *
 * `role="status"` with a visually hidden name (`srLabel`, default
 * "Loading", or the visible `label` when there is one) so assistive tech
 * announces it once. Sizes are the Button icon sizes (14 / 20 / 24 / 32)
 * plus `xl` for page-level loading.
 */
export const loaderStyles = cva(["inline-flex items-center justify-center text-current"], {
    variants: {
        size: {
            xs: "[--loader-size:14px]",
            sm: "[--loader-size:20px]",
            md: "[--loader-size:24px]",
            lg: "[--loader-size:32px]",
            xl: "[--loader-size:48px]",
        },
    },
    defaultVariants: {size: "md"},
})

export type LoaderVariantProps = VariantProps<typeof loaderStyles>
export type LoaderSize = NonNullable<LoaderVariantProps["size"]>

export const loaderPixelSize: Record<LoaderSize, number> = {xs: 14, sm: 20, md: 24, lg: 32, xl: 48}

export type LoaderProps = Omit<ComponentProps<"span">, "children"> & {
    size?: LoaderSize
    /** Visible title under the spinner (Figma "Transaction in Progress"). */
    label?: ReactNode
    /** Visible caption under the title (Figma "Please don't close this window until it finishes."). */
    caption?: ReactNode
    /** Name announced to assistive tech when there is no visible `label`. Default "Loading". */
    srLabel?: string
    /** Force the spinner even on CombJelly (e.g. inside a square). */
    spinnerOnly?: boolean
    /**
     * Neutral instead of brand-tinted (Tej, 2026-10-31): always the spinner (never the CJ Lights), in the
     * surrounding ink, or `text-primary` beside a label. For internal tools and text-heavy pages.
     */
    generic?: boolean
}

export const Loader = forwardRef<HTMLSpanElement, LoaderProps>(({size, label, caption, srLabel = "Loading", spinnerOnly = false, generic = false, className, ...props}, ref) => {
    const plain = spinnerOnly || generic
    // Figma's labeled Loader spins at 32; a bare spinner defaults to the Button icon size.
    const resolvedSize = size ?? (label != null || caption != null ? "lg" : "md")
    const px = loaderPixelSize[resolvedSize]
    const spinner = (
        <>
            <span className={cn("inline-flex", !plain && "dd-loader-default")}>
                <SpinnerGapIcon size={px} className="animate-spin" aria-hidden />
            </span>
            {/* The strip fades only beyond its pills, by its own height either side (`.dd-loader-strip`). */}
            {!plain && <CJLightsInline className="dd-loader-cj dd-loader-strip hidden" style={{height: px, "--dd-loader-fade": `${px}px`} as CSSProperties} />}
        </>
    )
    if (label == null && caption == null) {
        return (
            <span ref={ref} role="status" aria-live="polite" className={cn(loaderStyles({size: resolvedSize}), className)} {...props}>
                {spinner}
                <span className="sr-only">{srLabel}</span>
            </span>
        )
    }
    return (
        <span ref={ref} role="status" aria-live="polite" className={cn("inline-flex flex-col items-center text-center", className)} {...props}>
            <span className={cn(loaderStyles({size: resolvedSize}), generic ? "text-text-primary" : "text-primary-ink")}>{spinner}</span>
            {label != null ? <span className="header-md-medium text-text-primary">{label}</span> : <span className="sr-only">{srLabel}</span>}
            {caption != null && <span className="body-sm text-text-secondary">{caption}</span>}
        </span>
    )
})
Loader.displayName = "Loader"
