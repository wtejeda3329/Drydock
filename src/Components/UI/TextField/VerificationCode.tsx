import {type ComponentProps, forwardRef, Fragment, type ReactNode, useEffect, useState} from 'react'
import {Field} from '@base-ui/react/field'
import {OTPField} from '@base-ui/react/otp-field'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * VerificationCode — mirrors the Figma `Verification code input field` set
 * (Size: sm · md · lg × Digits: 4 · 6) built from the `_Mega input field base`
 * slot (Placeholder · Hover · Focused · Filled · Disabled).
 *
 * Built on Base UI OTP Field: one input per digit, typing advances, Backspace
 * retreats, arrow keys move, pasting fills every slot, `autocomplete` is
 * `one-time-code`, and the group is labeled by the label. Slots expose
 * `data-filled` / `data-disabled` / `data-invalid`, which the styles read;
 * `data-focused` is group-level in Base UI (set on every slot while any has
 * focus), so the focused ring uses native `:focus` instead.
 *
 * Slots are 84px wide with `corner-sm`, a `stroke-primary` outline and the
 * Primary Shadow xs; the placeholder "0" and the digit use the display face
 * (display md / lg / xl medium). Hover fills with `surface-transparent-10`;
 * a filled slot is NEUTRAL (a `surface-transparent-10` fill and primary text,
 * no ring) and the focused slot draws a 4px `primary-action` ring (an outline
 * inside the border, so the box never resizes) with primary-action ink; the
 * "0" placeholder
 * disappears while a slot is focused so the caret stands alone. Six digits split
 * 3 – 3 around a dash. The label and hint reuse the Text Field's styles.
 */
export const verificationSlotStyles = cva(
    [
        // ⚠️ FLUID, capped at the 84 the design asks for. It was a hard
        // `w-[84px]`: six slots plus the dash need about 603px, and a phone
        // has 390 — so the last slots were simply cut off, and no card width
        // fixes it because 603 does not fit a 390 viewport at all. Four
        // digits do not rescue it either (4 × 84 plus gaps is still wider
        // than a phone card).
        //
        // That matters more than most layout bugs because a verification
        // code is overwhelmingly typed ON A PHONE: the code arrives by SMS
        // or email, on the device in your hand.
        //
        // ⚠️ `min-w-0` is the part that makes it work. A flex item refuses
        // to shrink below its content without it, which is why this looks
        // like it should work without and does not.
        // ⚠️ SQUARE (Tej, 2026-10-14). The height used to come from padding plus
        // the digit's line height, which made every slot a tall rectangle — six
        // of them read as a row of playing cards rather than a code. Now the
        // width (fluid, capped at 84) IS the height, so a slot stays square at
        // any width; the row is `items-center`, so nothing stretches it.
        "flex aspect-square w-auto min-w-0 min-h-0 max-w-[84px] flex-1 items-center justify-center p-0 text-center rounded-sm border border-stroke-primary bg-transparent primary-shadow-xs",
        // ⚠️ KEEP the flash (Tej, 2026-10-21: "i actually love this flash"). The
        // outline has no colour at rest, so a ring fading in (transition-all)
        // starts from currentColor, the slot's `text-primary`, and an accepted
        // slot flashes a white ring on its way to green. Giving the outline a
        // resting colour here would remove it.
        "text-text-disabled placeholder:text-text-disabled focus:placeholder:text-transparent caret-primary-action outline-none transition-all duration-300",
        "hover:bg-surface-transparent-10",
        // ⚠️ Filled is NEUTRAL (Tej, 2026-10-21): a lighter fill and the
        // primary ink, no ring. It used to draw a 2px primary-action ring and
        // primary-action digits, so every typed slot was already green and
        // the ACCEPTED cascade below only thickened the ring: the success had
        // nothing to change from. The original CombJelly login (the
        // reference) kept typed digits grey-and-white so the cascade turned
        // them green. Green now means "typing here" (focus) or "accepted".
        "data-filled:bg-surface-transparent-10 data-filled:hover:bg-surface-transparent-25 data-filled:text-text-primary",
        // Native :focus — Base UI's data-focused is group-level (every slot carries it while any slot has focus).
        "focus:border-primary-action focus:outline-solid focus:outline-3 focus:-outline-offset-4 focus:outline-primary-action focus:text-primary-action",
        // Tailwind emits data-* variants after focus:, so a filled slot being edited needs the compound to keep the focused look.
        "data-filled:focus:text-primary-action",
        "data-disabled:opacity-40 data-disabled:bg-surface-transparent-10 data-disabled:pointer-events-none",
        "data-invalid:border-status-error data-invalid:outline-status-error data-invalid:text-status-error",
        // ⚠️ ACCEPTED: the FOCUSED ring, cascading. Each slot takes the 4px
        // `primary-action` ring the focused slot wears, plus a 10 %
        // `primary-action` wash, and keeps them, left to right, `revealStep`
        // apart (Tej, 2026-10-20: the success-green fill read wrong; the ring
        // alone was too subtle). Against the neutral FILLED slots, each one
        // visibly turns green.
        //
        // ⚠️ `!` because accepted has to beat FILLED, and an accepted slot is
        // also a filled one. Both are plain `[data-*]` selectors of equal
        // specificity, so without it the winner is whichever utility Tailwind
        // emitted last (measured: `data-filled`, whose fill would win). Same idiom
        // the Dropdown trigger uses for "active beats hover"; these are
        // colour and outline utilities with nothing hidden inside them.
        "data-accepted:border-primary-action! data-accepted:outline-solid! data-accepted:outline-3! data-accepted:-outline-offset-4! data-accepted:outline-primary-action! data-accepted:text-primary-action! data-accepted:bg-surface-transparent-primary-action-10!",
    ],
    {
        variants: {
            // The box is square and sized by its width, so a size changes only
            // the digit. No padding: it would come out of a phone-width slot.
            size: {
                sm: "display-md-medium",
                md: "display-lg-medium",
                lg: "display-xl-medium",
            },
        },
        defaultVariants: {size: "md"},
    },
)

export type VerificationCodeVariantProps = VariantProps<typeof verificationSlotStyles>
export type VerificationCodeSize = NonNullable<VerificationCodeVariantProps["size"]>

export type VerificationCodeProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
    /** Figma Size. */
    size?: VerificationCodeSize
    /** Figma Digits. Six digits are split 3 – 3 around a dash. */
    digits?: 4 | 6
    label?: ReactNode
    /** Hint text under the slots. */
    helper?: ReactNode
    /** Error message under the slots; also puts the slots in their error state. */
    error?: ReactNode
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    /** Called once every slot is filled. */
    onComplete?: (value: string) => void
    /**
     * The code was right. Slots take the focused ring (4px `primary-action`)
     * and a 10 % `primary-action` wash one at a time from the left,
     * `revealStep` apart, and keep them — so the
     * answer has a shape instead of arriving all at once.
     *
     * ⚠️ `disabled` is NOT the way to freeze an accepted code:
     * `data-disabled` drops the slots to 40% opacity, which dims exactly
     * the moment you are trying to celebrate. This leaves them lit and
     * stops taking input itself.
     */
    accepted?: boolean
    /** ms between slots lighting. 0 lights them together, and so does a
        reduced-motion preference. Default 100. */
    revealStep?: number
    /** Hide the digits (like a password). */
    mask?: boolean
    disabled?: boolean
    required?: boolean
    name?: string
    /** Sent to the form on completion when inside a `<form>`. */
    autoSubmit?: boolean
    /**
     * Span the container: the row is as wide as its parent and the slots
     * spread across it (they keep their square size, capped at 84), so the
     * first and last slot line up with whatever sits above and below, e.g.
     * a form's full-width button row.
     */
    fullWidth?: boolean
}

/**
 * How many slots are lit, counting up from the left once a code is accepted.
 *
 * ⚠️ It counts UP and each step claims everything before it, so a slot that
 * has lit stays lit — the alternative flickers as the number moves.
 *
 * ⚠️ Reduced motion gets the same answer, all at once. It is the answer
 * that matters, not the sweep.
 */
function useReveal(accepted: boolean, digits: number, step: number): number {
    const [lit, setLit] = useState(0)

    // ⚠️ Reset DURING RENDER on the transition, React's own "adjusting state
    // when a prop changes" pattern. Doing it inside the effect would be a
    // synchronous setState in an effect — a cascading render — and doing it
    // nowhere would light every slot at once the second time a code is
    // accepted, because `lit` would still be holding the last run's total.
    const [was, setWas] = useState(accepted)
    if (was !== accepted) {
        setWas(accepted)
        setLit(0)
    }

    useEffect(() => {
        if (!accepted) return
        const still = step <= 0 || (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        const timers = still
            ? [setTimeout(() => setLit(digits), 0)]
            : Array.from({length: digits}, (_, i) => setTimeout(() => setLit(i + 1), i * step))
        return () => timers.forEach(clearTimeout)
    }, [accepted, digits, step])

    return accepted ? lit : 0
}

export const VerificationCode = forwardRef<HTMLDivElement, VerificationCodeProps>(
    (
        {size = "md", digits = 4, label, helper, error, value, defaultValue, onValueChange, onComplete, accepted = false, revealStep = 100, mask, disabled, required, name, autoSubmit, fullWidth = false, className, ...props},
        ref,
    ) => {
        const gap = size === "sm" ? "gap-xs" : "gap-sm"
        const dashStyle = {sm: "display-md-medium", md: "display-lg-medium", lg: "display-xl-medium"}[size]
        const lit = useReveal(accepted, digits, revealStep)
        return (
            <Field.Root
                ref={ref}
                disabled={disabled}
                invalid={Boolean(error)}
                name={name}
                className={cn(
                    // ⚠️ `max-w-full` matters as much as the fluid slots do.
                    // An `inline-flex` root sizes to its CONTENT — six 84px
                    // slots and a dash, about 603px — so it never asks the
                    // slots to shrink and they never do, however fluid they
                    // are. Capping the root at its parent is what turns
                    // "can shrink" into "does".
                    "group max-w-full flex-col gap-xs",
                    fullWidth ? "flex w-full" : "inline-flex",
                    className,
                )}
                {...props}
            >
                {label != null && <Field.Label className="header-sm-medium text-text-tertiary data-invalid:text-status-error">{label}</Field.Label>}
                <OTPField.Root
                    length={digits}
                    value={value}
                    defaultValue={defaultValue}
                    onValueChange={(next) => {
                        onValueChange?.(next)
                        if (next.length === digits) onComplete?.(next)
                    }}
                    mask={mask}
                // ⚠️ `readOnly`, not `disabled`. Disabling drops the slots
                // to 40% opacity and dims the one moment the screen exists
                // for; this keeps them lit and simply stops taking input.
                readOnly={accepted}
                    required={required}
                    autoSubmit={autoSubmit}
                    className={cn("flex items-center", gap, fullWidth && "w-full justify-between")}
                >
                    {Array.from({length: digits}, (_, i) => (
                        <Fragment key={i}>
                            {digits === 6 && i === 3 && (
                                <span aria-hidden className={cn("text-text-disabled select-none", dashStyle)}>
                                    –
                                </span>
                            )}
                            <OTPField.Input
                                placeholder="0"
                                // ⚠️ `data-accepted` per slot, not a class on
                                // the group. The stagger is the point, and a
                                // group-level flag can only light all six.
                                data-accepted={i < lit ? "" : undefined}
                                className={verificationSlotStyles({size})}
                            />
                        </Fragment>
                    ))}
                </OTPField.Root>
                {error != null ? (
                    <Field.Error match className="body-lg-medium text-status-error">
                        {error}
                    </Field.Error>
                ) : (
                    helper != null && <Field.Description className="body-lg-medium text-text-tertiary">{helper}</Field.Description>
                )}
            </Field.Root>
        )
    },
)
VerificationCode.displayName = "VerificationCode"
