import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * Badge — a small label that SAYS something about what it sits on: a status ("Live", "Draft"), a count of what's
 * waiting (3 unread), a dot that something is new. Code-first (2026-12-18): no Figma set yet, so its `Matrix` story is
 * the reference until there is one.
 *
 * ★ A badge is not a Chip. A chip is a control (it filters, toggles, is chosen or dismissed), so it has hover, held and
 * focus looks; a badge is read, never pressed, and has none. Something a person clicks is a Chip, a Button, or a link
 * the badge sits inside.
 *
 * Tones: `brand` (the brand's wash, `primary-ink` text), `strong` (the brand's fill, for a count that must be seen),
 * `neutral`, and the notification palette's `success` / `warning` / `error` (the `surface-*` fills with their inverted
 * ink, as a Snackbar's). `generic` turns the two brand tones neutral (the wash to `-neutral-10`, the fill to the
 * inverted surface), for internal tools and text-heavy pages; status tones keep their colour, which is their meaning.
 * Sizes: `sm` 20 tall, `md` 24 (the control scale's `2xs`), always a pill.
 */
export const badgeStyles = cva(
    ["inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-pill align-middle tabular-nums"],
    {
        variants: {
            tone: {
                brand: "",
                strong: "",
                neutral: "bg-surface-transparent-neutral-10 text-text-secondary",
                success: "bg-surface-success text-surface-success-inverted",
                warning: "bg-surface-warning text-surface-warning-inverted",
                error: "bg-surface-error text-surface-error-inverted",
            },
            size: {
                // A badge sits beside text and controls but isn't one, so its height is its own: 20 and 24.
                sm: "h-[20px] min-w-[20px] px-xs body-xs-semibold",
                md: "h-[24px] min-w-[24px] px-sm body-sm-medium",
            },
            generic: {false: "", true: ""},
            /** A dot: no text, 8 (sm) or 10 (md) across, in its tone's solid colour. */
            dot: {false: "", true: "px-0"},
        },
        compoundVariants: [
            {tone: "brand", generic: false, className: "bg-surface-transparent-primary-action-10 text-primary-ink"},
            {tone: "brand", generic: true, className: "bg-surface-transparent-neutral-10 text-text-primary"},
            {tone: "strong", generic: false, className: "bg-primary-action text-text-on-primary"},
            {tone: "strong", generic: true, className: "bg-surface-elevation-0-inverted text-text-primary-inverted"},
            // A dot has no text to carry its tone, so it takes the tone's solid colour: a wash alone all but vanished.
            {dot: true, tone: ["brand", "strong"], generic: false, className: "bg-primary-action"},
            {dot: true, tone: ["brand", "strong"], generic: true, className: "bg-surface-elevation-0-inverted"},
            {dot: true, tone: "neutral", className: "bg-text-tertiary"},
            {dot: true, tone: "success", className: "bg-status-success"},
            {dot: true, tone: "warning", className: "bg-status-warning"},
            {dot: true, tone: "error", className: "bg-status-error"},
            {dot: true, size: "sm", className: "size-[8px] min-w-[8px] h-[8px]"},
            {dot: true, size: "md", className: "size-[10px] min-w-[10px] h-[10px]"},
        ],
        defaultVariants: {tone: "brand", size: "md", generic: false, dot: false},
    },
)

export type BadgeVariantProps = VariantProps<typeof badgeStyles>
export type BadgeTone = NonNullable<BadgeVariantProps["tone"]>
export type BadgeSize = NonNullable<BadgeVariantProps["size"]>

export type BadgeProps = Omit<ComponentProps<"span">, "children"> & {
    /** The words. For a number, use `count`. */
    children?: ReactNode
    /** A number to show, capped at `max` ("99+"). Zero shows nothing unless `showZero`. */
    count?: number
    /** The most `count` shows before it reads "max+". Default 99. */
    max?: number
    /** Show a `count` of 0 ("0"), where it means something. Default false: no count, no badge. */
    showZero?: boolean
    /** A dot with no text, for "something new here". Give it `label`. */
    dot?: boolean
    /**
     * What a screen reader says in place of what's shown: "3 unread messages" for a 3, "New" for a dot. A dot needs it;
     * a count usually does, because "3" alone says nothing.
     */
    label?: string
    tone?: BadgeTone
    size?: BadgeSize
    /** Neutral brand tones, for internal tools and text-heavy pages. Status tones keep their colour. Default false. */
    generic?: boolean
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
    ({count, max = 99, showZero = false, dot = false, label, tone = "brand", size = "md", generic = false, className, children, ...props}, ref) => {
        if (count != null && count <= 0 && !showZero && !dot) return null
        const shown = dot ? null : count != null ? (count > max ? `${max}+` : String(count)) : children
        return (
            <span ref={ref} className={cn(badgeStyles({tone, size, generic, dot}), className)} {...props}>
                {label ? (
                    <>
                        {shown != null && <span aria-hidden>{shown}</span>}
                        <span className="sr-only">{label}</span>
                    </>
                ) : (
                    shown
                )}
            </span>
        )
    },
)
Badge.displayName = "Badge"
