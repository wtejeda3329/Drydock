import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {SpinnerGapIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {CJLightsInline} from '../../Brand/CJLights/CJLightsInline'

/**
 * Loader — the Figma Loading page's `Loader` (292 × 77): a spinning
 * Phosphor SpinnerGap in `primary-action` with an optional `label`
 * ("Transaction in Progress") and `caption` ("Please don't close this
 * window until it finishes.") stacked and centred under it. On the
 * CombJelly brand the spinner becomes the CJ Lights strip — the same swap
 * `Button` makes while `loading`, driven by the `.dd-loader-default` /
 * `.dd-loader-cj` brand rules in `drydock.css`.
 *
 * `role="status"` with a visually hidden name (`srLabel`, default
 * "Loading", or the visible `label` when there is one) so assistive tech
 * announces it once. Sizes are the Button icon sizes (14 / 20 / 24 / 32)
 * plus `xl` for page-level loading.
 *
 * ⚠ Figma reconciliation pending: the design context (4531:19388) could
 * not be pulled (Figma MCP daily limit, REST token rejected); the label /
 * caption styles follow Tej's screenshot — Header md over `body-lg` (14, the
 * product type floor; the 292 width matches it) in `text-secondary` — and
 * need checking against the node.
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
}

export const Loader = forwardRef<HTMLSpanElement, LoaderProps>(({size = "md", label, caption, srLabel = "Loading", spinnerOnly = false, className, ...props}, ref) => {
    const px = loaderPixelSize[size]
    const spinner = (
        <>
            <span className={cn("inline-flex", !spinnerOnly && "dd-loader-default")}>
                <SpinnerGapIcon size={px} className="animate-spin" aria-hidden />
            </span>
            {!spinnerOnly && <CJLightsInline className="dd-loader-cj hidden" style={{height: px}} />}
        </>
    )
    if (label == null && caption == null) {
        return (
            <span ref={ref} role="status" aria-live="polite" className={cn(loaderStyles({size}), className)} {...props}>
                {spinner}
                <span className="sr-only">{srLabel}</span>
            </span>
        )
    }
    return (
        <span ref={ref} role="status" aria-live="polite" className={cn("inline-flex flex-col items-center gap-2xs text-center", className)} {...props}>
            <span className={cn(loaderStyles({size}), "text-primary-action")}>{spinner}</span>
            {label != null ? <span className="header-md text-text-primary">{label}</span> : <span className="sr-only">{srLabel}</span>}
            {caption != null && <span className="body-lg text-text-secondary">{caption}</span>}
        </span>
    )
})
Loader.displayName = "Loader"
