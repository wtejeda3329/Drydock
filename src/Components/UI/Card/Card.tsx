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
 * column; `CardTitle` (`header-2xl-semibold`) and `CardBody` (`body-sm` in
 * `text-secondary`) are the two Figma text roles.
 *
 * `interactive` turns the card into a Base UI `Button` (or a link via
 * `render`) with the mandatory hover state: the hairline brightens to
 * `primary-ink` and the surface lifts to the 25 % tint.
 */
/**
 * The glass WITHOUT its shadow: a 10 % primary tint, the subtle stroke, and
 * a faint 20px inner glow (`::after`, so it stacks on top of whatever drop
 * shadow the caller paints).
 *
 * ⚠️ Split out from `glassSurface` because **every mist shadow carries a
 * `backdrop-filter`** as well as a box-shadow (xs 2px … lg 12px). So a
 * component that wanted a lighter shadow could not simply add one: it
 * landed a second `backdrop-filter`, and which one won came down to where
 * the two utilities sat in the stylesheet. Consumers were reaching for
 * Tailwind's `!` to force it, which then marked the blur important too and
 * silently thinned the glass.
 *
 * Picking the shadow at the call site makes that a choice instead of a
 * collision. `glassSurface` below keeps the old pairing so nothing outside
 * moves.
 */
export const glassFill = "border border-stroke-subtle bg-surface-transparent-primary-action-10-inverted text-text-primary"
/** The glass's 20px inner glow, painted by `::after` so it stacks over any drop shadow. */
export const glassGlow =
    "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_20px_var(--dd-surface-transparent-10-inverted)]"
export const glassBase = `${glassFill} ${glassGlow}`

/**
 * The Figma glass as a card wears it: `glassBase` plus Mist Shadow lg and
 * the 16px backdrop blur.
 *
 * ⚠️ The blur is declared TWICE here — once by `mist-shadow-lg` (12px) and
 * once by `backdrop-blur-[16px]` — and the winner is stylesheet order, not
 * intent. Kept as-is so the card does not move, but anything new should
 * compose `glassBase` with the shadow it actually wants.
 */
export const glassSurface = `${glassBase} mist-shadow-lg backdrop-blur-[16px]`

/**
 * The glass when it floats over a scrim (Modal, Drawer, AlertDialogue):
 * the 10 % tint alone lets the dark scrim bleed through and greys the panel
 * out in light mode (Tej 2026-09-07), so the popup gets an opaque
 * `surface-elevation-1` base with the same tint composited on top — the
 * look the Figma symbol has on a page. Add AFTER `glassSurface`.
 */
export const overlaySurface =
    "bg-surface-elevation-1 bg-[linear-gradient(var(--dd-surface-transparent-primary-action-10-inverted),var(--dd-surface-transparent-primary-action-10-inverted))]"

/**
 * NEUTRAL tint — the same panel with the brand taken out of it.
 *
 * ⚠️ The brand tint is right when the dialog IS the brand talking: a
 * subscribe flow, a plan picker. It is too much on a dense or workaday
 * panel (Tej, 2026-09-22), and without a prop the only way out was to
 * override `className` and paint over a token that had already been
 * painted — which every product then re-decided for itself.
 *
 * Three things change and no others: the fill loses the tint, the stroke
 * moves to the neutral ramp, and the header's icon disc goes neutral with
 * it. The inset glow and the shadow are already neutral.
 */
export const neutralSurface = "border-stroke-neutral-subtle bg-surface-transparent-neutral-10 bg-none"

/**
 * Neutral over a scrim: the opaque base with no wash on top of it.
 *
 * ⚠️ `bg-none` as well as the colour. `overlaySurface` paints its tint as a
 * `linear-gradient`, which is a background IMAGE — so replacing the
 * background-color alone leaves the wash sitting on top of the new fill,
 * looking like the neutral prop did nothing.
 */
export const neutralOverlaySurface = "bg-surface-elevation-1 bg-none"

export type SurfaceTint = "brand" | "neutral"

/**
 * The fill for a panel, given its tint and whether it floats over a scrim.
 * One place, so `Card`, `ModalCard`, `Modal`, `Drawer` cannot drift.
 */
export function tintedSurface(tint: SurfaceTint, overlay: boolean): string {
    if (tint === "neutral") return overlay ? `${neutralSurface} ${neutralOverlaySurface}` : neutralSurface
    return overlay ? overlaySurface : ""
}

/**
 * ★ `elevated` and `tint` (Tej, 2026-10-31). The Figma card is the brand glass
 * with Mist Shadow lg, right for a consumer page where the card is part of the
 * product's character. On an internal tool or a text-heavy page (help, docs,
 * settings, an admin console) a page of shadowed, tinted cards is decoration:
 * use `tint="neutral"` and `elevated={false}` there.
 */
export const cardStyles = cva(["relative flex w-full flex-col gap-density-md rounded-md px-xl py-density-md text-left", glassFill], {
    variants: {
        interactive: {
            true: "cursor-pointer select-none transition-[border-color,background-color,box-shadow,color,scale] duration-300 pressable pressed:duration-100 pressed:scale-97 motion-reduce:transition-[border-color,background-color,box-shadow,color] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
            false: "",
        },
        /** The Figma card: the inner glow, Mist Shadow lg and the 16px backdrop blur. `false` is a flat panel: none of them. */
        elevated: {
            true: [glassGlow, "mist-shadow-lg backdrop-blur-[16px]"],
            false: "",
        },
        tint: {
            brand: "",
            neutral: neutralSurface,
        },
    },
    compoundVariants: [
        {interactive: true, tint: "brand", className: "hover:border-primary-ink hover:bg-surface-transparent-primary-action-25-inverted pressed:border-primary-ink pressed:bg-surface-transparent-primary-action-50-inverted"},
        {interactive: true, tint: "neutral", className: "hover:border-stroke-neutral-primary hover:bg-surface-transparent-primary-10-inverted pressed:border-stroke-neutral-primary pressed:bg-surface-transparent-primary-25-inverted"},
    ],
    defaultVariants: {interactive: false, elevated: true, tint: "brand"},
})

export type CardVariantProps = VariantProps<typeof cardStyles>

export type CardProps = ComponentProps<"div"> & {
    /** Make the whole card a control: renders a Base UI Button (or `render` for a link). */
    interactive?: boolean
    render?: ComponentProps<typeof BaseButton>["render"]
    disabled?: boolean
    /** The inner glow, Mist Shadow lg and backdrop blur. Default true (Figma); `false`, a flat panel, on internal and text-heavy pages. */
    elevated?: boolean
    /** `brand` (default, Figma) or `neutral`: the brand taken out of the fill and stroke, for internal and text-heavy pages. */
    tint?: SurfaceTint
}

export const Card = forwardRef<HTMLDivElement, CardProps>(({interactive = false, elevated = true, tint = "brand", render, disabled, className, children, ...props}, ref) => {
    if (interactive) {
        return (
            <BaseButton
                ref={ref as never}
                render={render}
                disabled={disabled}
                className={cn(cardStyles({interactive: true, elevated, tint}), "disabled:opacity-40 disabled:pointer-events-none data-disabled:opacity-40 data-disabled:pointer-events-none", className)}
                {...(props as ComponentProps<typeof BaseButton>)}
            >
                {children}
            </BaseButton>
        )
    }
    return (
        <div ref={ref} className={cn(cardStyles({interactive: false, elevated, tint}), className)} {...props}>
            {children}
        </div>
    )
})
Card.displayName = "Card"

export function CardTitle({className, children, ...props}: ComponentProps<"h3">) {
    return (
        <h3 className={cn("header-2xl-semibold", className)} {...props}>
            {children}
        </h3>
    )
}

export function CardBody({className, children, ...props}: ComponentProps<"div">) {
    return (
        <div className={cn("flex flex-col gap-density-xs body-sm text-text-primary", className)} {...props}>
            {children}
        </div>
    )
}

/** Small caption in the top-right corner (Figma "Card Caption"). */
export function CardCaption({className, children, ...props}: ComponentProps<"span">) {
    return (
        <span className={cn("absolute top-md right-xl body-sm text-text-tertiary", className)} {...props}>
            {children}
        </span>
    )
}
