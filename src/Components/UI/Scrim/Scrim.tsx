import {type ComponentProps, forwardRef} from 'react'
import {cva} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * Figma Scrim (4957:4012): three weights, each a scrim colour token with its
 * own background blur.
 *
 * ⚠️ The blur runs OPPOSITE to the tint (Tej's Figma, 2026-10-18): Light
 * dims the least, so it blurs the most to push what is behind it back;
 * Heavy is dark enough to do that on its own and blurs the least. Figma
 * labels them 24 / 16 / 8; Figma's background-blur number is twice the CSS
 * radius, so they are 12 / 8 / 4 here (Figma's own codegen agrees).
 */
const weights = {
    light: "bg-surface-scrim-light backdrop-blur-[12px]",
    medium: "bg-surface-scrim-medium backdrop-blur-[8px]",
    heavy: "bg-surface-scrim-heavy backdrop-blur-[4px]",
}

export type ScrimWeight = keyof typeof weights

export const scrimStyles = cva("inset-0", {
    variants: {weight: weights},
    defaultVariants: {weight: "medium"},
})

export type ScrimProps = ComponentProps<"div"> & {
    /** `light`, `medium` (default) or `heavy`. */
    weight?: ScrimWeight
    /**
     * Fill the nearest positioned ancestor instead of the viewport — for a
     * scrim over one panel, or a preview inside a page.
     */
    contained?: boolean
}

/**
 * Scrim — dims and blurs whatever is behind an overlay.
 *
 * `Modal`, `Drawer`, `NavSideDrawer` and `AlertDialogue` already draw one
 * (their `scrim` prop picks the weight). Reach for this directly for an
 * overlay of your own. It is decoration, so it is hidden from assistive tech;
 * closing on a click is yours to wire up.
 */
export const Scrim = forwardRef<HTMLDivElement, ScrimProps>(({weight = "medium", contained = false, className, ...props}, ref) => (
    <div ref={ref} aria-hidden className={cn(contained ? "absolute" : "fixed", scrimStyles({weight}), className)} {...props} />
))
Scrim.displayName = "Scrim"
