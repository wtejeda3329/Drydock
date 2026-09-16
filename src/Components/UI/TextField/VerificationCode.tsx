import {type ComponentProps, forwardRef, Fragment, type ReactNode} from 'react'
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
 * a filled slot draws a 2px `primary-action` ring and the focused slot a 4px
 * one (outlines inside the border, so the box never resizes) with primary
 * ink; the "0" placeholder
 * disappears while a slot is focused so the caret stands alone. Six digits split
 * 3 – 3 around a dash. The label and hint reuse the Text Field's styles.
 */
export const verificationSlotStyles = cva(
    [
        "flex w-[84px] items-center justify-center text-center rounded-sm border border-stroke-primary bg-transparent primary-shadow-xs",
        "text-text-disabled placeholder:text-text-disabled focus:placeholder:text-transparent caret-primary-action outline-none transition-all duration-300",
        "hover:bg-surface-transparent-10",
        // Filled: 2px primary ring (1px border + 1px outline inside it). Focused: 4px, so the active slot is unmistakable.
        "data-filled:border-primary-action data-filled:outline-solid data-filled:outline-1 data-filled:-outline-offset-2 data-filled:outline-primary-action data-filled:text-primary-action",
        // Native :focus — Base UI's data-focused is group-level (every slot carries it while any slot has focus).
        "focus:border-primary-action focus:outline-solid focus:outline-3 focus:-outline-offset-4 focus:outline-primary-action focus:text-primary-action",
        // Tailwind emits data-* variants after focus:, so a filled slot needs the compound to keep the 4px ring while focused.
        "data-filled:focus:outline-3 data-filled:focus:-outline-offset-4",
        "data-disabled:opacity-40 data-disabled:bg-surface-transparent-10 data-disabled:pointer-events-none",
        "data-invalid:border-status-error data-invalid:outline-status-error data-invalid:text-status-error",
    ],
    {
        variants: {
            /* eslint-disable drydock/spacing-axis -- a control's padding is its Figma-spec'd geometry; density reaches it through the label's line height, which every text style takes from --dd-density-line-height; a slot that grew would also break the 2px inset ring. */
            size: {
                sm: "min-h-[84px] px-xs py-2xs display-md-medium",
                md: "px-xs py-xs display-lg-medium",
                lg: "px-xs py-sm display-xl-medium",
            },
            /* eslint-enable drydock/spacing-axis */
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
    /** Hide the digits (like a password). */
    mask?: boolean
    disabled?: boolean
    required?: boolean
    name?: string
    /** Sent to the form on completion when inside a `<form>`. */
    autoSubmit?: boolean
}

export const VerificationCode = forwardRef<HTMLDivElement, VerificationCodeProps>(
    (
        {size = "md", digits = 4, label, helper, error, value, defaultValue, onValueChange, onComplete, mask, disabled, required, name, autoSubmit, className, ...props},
        ref,
    ) => {
        const gap = size === "sm" ? "gap-xs" : "gap-sm"
        const dashStyle = {sm: "display-md-medium", md: "display-lg-medium", lg: "display-xl-medium"}[size]
        return (
            <Field.Root
                ref={ref}
                disabled={disabled}
                invalid={Boolean(error)}
                name={name}
                className={cn("group inline-flex flex-col gap-xs", className)}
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
                    required={required}
                    autoSubmit={autoSubmit}
                    className={cn("flex items-center", gap)}
                >
                    {Array.from({length: digits}, (_, i) => (
                        <Fragment key={i}>
                            {digits === 6 && i === 3 && (
                                <span aria-hidden className={cn("text-text-disabled select-none", dashStyle)}>
                                    –
                                </span>
                            )}
                            <OTPField.Input placeholder="0" className={verificationSlotStyles({size})} />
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
