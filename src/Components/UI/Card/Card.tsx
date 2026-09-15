import {type ComponentProps, forwardRef} from 'react'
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
 * column; `CardTitle` (`header-lg-semibold`) and `CardBody` (`body-lg` in
 * `text-secondary`) are the two Figma text roles.
 *
 * `interactive` turns the card into a Base UI `Button` (or a link via
 * `render`) with the mandatory hover state: the hairline brightens to
 * `primary-action` and the surface lifts to the 25 % tint.
 */
/**
 * The Figma glass: a 10 % primary tint over a 16px backdrop blur, the subtle
 * stroke, Mist Shadow lg, and a faint 20px inner glow (`::after`, so it
 * stacks on top of the drop shadow the utility already paints).
 */
export const glassSurface =
    "border border-stroke-subtle bg-surface-transparent-primary-action-10-inverted text-text-primary mist-shadow-lg backdrop-blur-[16px] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_20px_var(--dd-surface-transparent-10-inverted)]"

/**
 * The glass when it floats over a scrim (Modal, Drawer, AlertDialogue):
 * the 10 % tint alone lets the dark scrim bleed through and greys the panel
 * out in light mode (Tej 2026-09-07), so the popup gets an opaque
 * `surface-elevation-1` base with the same tint composited on top — the
 * look the Figma symbol has on a page. Add AFTER `glassSurface`.
 */
export const overlaySurface =
    "bg-surface-elevation-1 bg-[linear-gradient(var(--dd-surface-transparent-primary-action-10-inverted),var(--dd-surface-transparent-primary-action-10-inverted))]"

export const cardStyles = cva(["relative flex w-full flex-col gap-density-md rounded-md px-xl py-density-md text-left", glassSurface], {
    variants: {
        interactive: {
            true: "cursor-pointer select-none transition-[border-color,background-color,box-shadow,color] duration-300 hover:border-primary-action hover:bg-surface-transparent-primary-action-25-inverted focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action",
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
                className={cn(cardStyles({interactive: true}), "disabled:opacity-40 disabled:pointer-events-none data-disabled:opacity-40 data-disabled:pointer-events-none", className)}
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
        <h3 className={cn("header-lg-semibold", className)} {...props}>
            {children}
        </h3>
    )
}

export function CardBody({className, children, ...props}: ComponentProps<"div">) {
    return (
        <div className={cn("flex flex-col gap-density-xs body-lg text-text-primary", className)} {...props}>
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
