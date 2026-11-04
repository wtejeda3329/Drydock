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
 * Slots are square, fluid up to 48 / 64 / 84px (sm / md / lg), `corner-sm`,
 * with no fill and a 1px `stroke-neutral-subtle` border, empty or filled
 * (`stroke-neutral-primary` on hover). The slot being typed in and an accepted code take a 1px
 * `primary-action` ring (an outline inside the box, so it never resizes) and
 * a 10 % `primary-action` wash; an error, a 1px `status-error` ring. The
 * digit uses the header face (header md / lg / xl), and the "0" placeholder
 * disappears while a slot is focused so the caret stands alone. Six digits split
 * 3 – 3 around a dash. The label and hint reuse the Text Field's styles.
 */
export const verificationSlotStyles = cva(
    [
        // ⚠️ FLUID, capped per size (see `size`). It was a hard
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
        // ⚠️ The ORIGINAL CombJelly login is the reference (Tej, 2026-10-21:
        // "make it much more like the original"), then Tej's own call the same
        // day: no fill at rest, empty or filled, just a 1px
        // `stroke-neutral-subtle` border; the slot being typed in and an
        // accepted code take a 1px `primary-action` ring and a 10%
        // `primary-action` fill. The cap on the width is per
        // size (below), 64 at md like the original.
        "flex aspect-square w-auto min-w-0 min-h-0 flex-1 items-center justify-center p-0 text-center rounded-sm border border-stroke-neutral-subtle bg-transparent",
        // ⚠️ `outline-primary-action` at rest, while there is no outline: a
        // ring fades IN (transition-all), and with no colour of its own it
        // would start from currentColor (the white digit), so an accepted
        // slot flashed a white ring on its way to green. Tej liked it at a
        // 4px ring, then ruled it out at 1px (2026-10-21): no flash. The
        // width and offset sit at rest too, or they animate (from Chrome's 3px
        // default width, from a 0 offset) and the ring briefly looks doubled.
        "text-text-primary placeholder:text-text-disabled focus:placeholder:text-transparent outline-none outline-1 -outline-offset-1 transition-all duration-300",
        "hover:border-stroke-neutral-primary",
        // Focused (native :focus; Base UI's data-focused is group-level): the
        // 1px primary-action ring, drawn over the border, and a 10%
        // primary-action fill. Filled slots look like empty ones, so green
        // means "typing here" or "accepted" and the cascade has something to
        // change from.
        "focus:outline-solid focus:outline-1 focus:-outline-offset-1",
        "data-disabled:opacity-40 data-disabled:pointer-events-none",
        "data-invalid:outline-solid data-invalid:outline-1 data-invalid:-outline-offset-1 data-invalid:outline-status-error",
        // ⚠️ ACCEPTED: the focused look, cascading. Each slot takes the 1px
        // ring and the 10% wash and keeps them, left to right, `revealStep`
        // apart; the digit stays in the primary ink, as the original did.
        //
        // ⚠️ `!` because accepted has to beat FILLED, and an accepted slot is
        // also a filled one. Both are plain `[data-*]` selectors of equal
        // specificity, so without it the winner is whichever utility Tailwind
        // emitted last (measured: `data-filled`, whose fill would win). Same
        // idiom the Dropdown trigger uses for "active beats hover"; these are
        // colour and outline utilities with nothing hidden inside them.
        "data-accepted:outline-solid! data-accepted:outline-1! data-accepted:-outline-offset-1!",
    ],
    {
        variants: {
            // Square and sized by its width (fluid, capped per size), the digit
            // in the header face (Space Grotesk in CombJelly, as the original).
            // No padding: it would come out of a phone-width slot.
            // ★ The slot is as tall as a field of its size on the control scale (Tej 2026-10-31), so a code sits level
            // with the fields and buttons beside it. It was 48 / 64 / 84; each step keeps the digit of the old slot
            // that maps to it (docs/size-scale-migration.md): `md` the old Small, `xl` the old Medium, `3xl` the old
            // Large.
            size: {
                sm: "max-w-[40px] header-md",
                md: "max-w-[48px] header-xl",
                lg: "max-w-[56px] header-xl",
                xl: "max-w-[64px] header-2xl",
                "2xl": "max-w-[72px] header-2xl",
                "3xl": "max-w-[80px] header-3xl",
            },
            /**
             * The ring, the wash and the caret: brand by default; neutral with `generic` (Tej, 2026-10-31) — a strong
             * neutral ring and a 10 % neutral wash on the slot being typed in and on an accepted code.
             */
            generic: {
                false: "caret-primary-action outline-primary-action focus:outline-primary-action focus:bg-surface-transparent-primary-action-10 data-accepted:outline-primary-action! data-accepted:bg-surface-transparent-primary-action-10!",
                true: "caret-text-primary outline-text-secondary focus:outline-text-secondary focus:bg-surface-transparent-primary-10-inverted data-accepted:outline-text-secondary! data-accepted:bg-surface-transparent-primary-10-inverted!",
            },
        },
        defaultVariants: {size: "md", generic: false},
    },
)

export type VerificationCodeVariantProps = VariantProps<typeof verificationSlotStyles>
export type VerificationCodeSize = NonNullable<VerificationCodeVariantProps["size"]>

export type VerificationCodeProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
    /** Figma Size. */
    size?: VerificationCodeSize
    /** Neutral ring and wash instead of the brand's, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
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
     * The code was right. Slots take the focused ring (1px `primary-action`)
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
        {size = "md", generic = false, digits = 4, label, helper, error, value, defaultValue, onValueChange, onComplete, accepted = false, revealStep = 100, mask, disabled, required, name, autoSubmit, fullWidth = false, className, ...props},
        ref,
    ) => {
        const gap = size === "sm" || size === "md" ? "gap-xs" : "gap-sm"
        // The dash between the halves takes the slot's digit style.
        const dashStyle = {sm: "header-md", md: "header-xl", lg: "header-xl", xl: "header-2xl", "2xl": "header-2xl", "3xl": "header-3xl"}[size]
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
                {label != null && <Field.Label className="header-md-medium text-text-tertiary data-invalid:text-status-error">{label}</Field.Label>}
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
                                className={verificationSlotStyles({size, generic})}
                            />
                        </Fragment>
                    ))}
                </OTPField.Root>
                {error != null ? (
                    <Field.Error match className="body-sm-medium text-status-error">
                        {error}
                    </Field.Error>
                ) : (
                    helper != null && <Field.Description className="body-sm-medium text-text-tertiary">{helper}</Field.Description>
                )}
            </Field.Root>
        )
    },
)
VerificationCode.displayName = "VerificationCode"
