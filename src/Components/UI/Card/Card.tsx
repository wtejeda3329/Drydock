import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Button as BaseButton} from '@base-ui/react/button'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * Card — mirrors the Figma `CardBase` component (Card page): the generic
 * glass container "to create bespoke cards with relevant states from".
 *
 * The glass surface is `surface-transparent-primary-action-10-inverted` with
 * a `stroke-subtle` hairline, `corner-md`, `p-xl` and the Mist Shadow lg
 * (drop shadows + backdrop blur + inner glow). Content is a `gap-density-md`
 * column; `CardTitle` (`header-md-semibold`) and `CardBody` (`body-lg` in
 * `text-secondary`) are the two Figma text roles.
 *
 * `interactive` turns the card into a Base UI `Button` (or a link via
 * `render`) with the mandatory hover state: the hairline brightens to
 * `primary-action` and the surface lifts to the 25 % tint.
 *
 * ⚠ Figma reconciliation pending: the Figma MCP hit its daily limit before
 * the CardBase design context could be pulled; surface tokens follow the
 * system's glass pattern (Menu / Info notification) and the outer geometry
 * (400 × 306, p-xl) from the node tree. Verify against `CardBase` 4602:33165.
 */
export const glassSurface = "border border-stroke-subtle bg-surface-transparent-primary-action-10-inverted text-text-primary mist-shadow-lg"

export const cardStyles = cva(["relative flex w-full flex-col gap-density-md rounded-md p-xl text-left", glassSurface], {
    variants: {
        interactive: {
            true: "cursor-pointer select-none transition-all duration-300 hover:border-primary-action hover:bg-surface-transparent-primary-action-25-inverted focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action",
            false: "",
        },
    },
    defaultVariants: {interactive: false},
})

export type CardVariantProps = VariantProps<typeof cardStyles>

export type CardProps = ComponentProps<"div"> & {
    /** Make the whole card a control: renders a Base UI Button (or `render` for a link). */
    interactive?: boolean
    render?: ComponentProps<typeof BaseButton>["render"]
    disabled?: boolean
}

export const Card = forwardRef<HTMLDivElement, CardProps>(({interactive = false, render, disabled, className, children, ...props}, ref) => {
    if (interactive) {
        return (
            <BaseButton
                ref={ref as never}
                render={render}
                disabled={disabled}
                className={cn(cardStyles({interactive: true}), "disabled:opacity-40 disabled:pointer-events-none", className)}
                {...(props as ComponentProps<typeof BaseButton>)}
            >
                {children}
            </BaseButton>
        )
    }
    return (
        <div ref={ref} className={cn(cardStyles({interactive: false}), className)} {...props}>
            {children}
        </div>
    )
})
Card.displayName = "Card"

export function CardTitle({className, children, ...props}: ComponentProps<"h3">) {
    return (
        <h3 className={cn("header-md-semibold", className)} {...props}>
            {children}
        </h3>
    )
}

export function CardBody({className, children, ...props}: ComponentProps<"div">) {
    return (
        <div className={cn("flex flex-col gap-density-xs body-lg text-text-secondary", className)} {...props}>
            {children}
        </div>
    )
}

/** Small caption in the top-right corner (Figma "Card Caption"). */
export function CardCaption({className, children, ...props}: ComponentProps<"span">) {
    return (
        <span className={cn("absolute top-md right-xl body-lg text-text-tertiary", className)} {...props}>
            {children}
        </span>
    )
}

export type {ReactNode as CardChildren}
