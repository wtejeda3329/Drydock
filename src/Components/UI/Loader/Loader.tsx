import {type ComponentProps, forwardRef} from 'react'
import {SpinnerGapIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {CJLightsInline} from '../../Brand/CJLights/CJLightsInline'

/**
 * Loader — the Figma Loading page: the standard `Loader` (a spinning
 * Phosphor SpinnerGap in the current ink) and, on the CombJelly brand, the
 * CJ Lights strip in its place — the same swap `Button` makes while
 * `loading`, driven by the `.dd-loader-default` / `.dd-loader-cj` brand
 * rules in `drydock.css`, so a loader never needs to know the brand.
 *
 * `role="status"` with a visually hidden `label` ("Loading") so assistive
 * tech announces it once; pass `label` to say what is loading. Sizes are the
 * Button icon sizes (14 / 20 / 24 / 32) plus `xl` for page-level loading.
 *
 * ⚠ Figma reconciliation pending: the Figma MCP hit its daily limit before
 * the `Loader` design context (4531:19388, 292 × 77) could be pulled; the
 * size ramp and the spinner glyph mirror `Button`'s loading state.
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
    /** Announced to assistive tech. */
    label?: string
    /** Force the spinner even on CombJelly (e.g. inside a square). */
    spinnerOnly?: boolean
}

export const Loader = forwardRef<HTMLSpanElement, LoaderProps>(({size = "md", label = "Loading", spinnerOnly = false, className, ...props}, ref) => {
    const px = loaderPixelSize[size]
    return (
        <span ref={ref} role="status" aria-live="polite" className={cn(loaderStyles({size}), className)} {...props}>
            <span className={cn("inline-flex", !spinnerOnly && "dd-loader-default")}>
                <SpinnerGapIcon size={px} className="animate-spin" aria-hidden />
            </span>
            {!spinnerOnly && <CJLightsInline className="dd-loader-cj hidden" style={{height: px}} />}
            <span className="sr-only">{label}</span>
        </span>
    )
})
Loader.displayName = "Loader"
