import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Switch} from '@base-ui/react/switch'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * ToggleBase — the switch on its own, Figma `_ToggleBase`.
 *
 * Built on Base UI Switch: a `role="switch"` control with `aria-checked`, a
 * hidden input for forms, Space / Enter to flip, and `data-checked` /
 * `data-disabled` on both the track and the thumb, which the styles read.
 *
 * The track is a pill with `3xs` padding: 48 × 20 (Medium) or 56 × 24
 * (Large). Off it is `surface-transparent-neutral-50`, lifting to `-75` on
 * hover; On it is `primary-action`, darkened on hover by the
 * `surface-transparent-25` overlay. The thumb (28 × 16 / 32 × 20) is
 * `text-on-primary` and slides to the far end when on. Disabled is 40 %
 * opacity.
 *
 * It has no label, so it needs an `aria-label`. With a visible label, use
 * `Toggle`.
 */
export const toggleStyles = cva(
    [
        "group relative inline-flex shrink-0 items-center rounded-pill p-3xs cursor-pointer select-none outline-none",
        "bg-surface-transparent-neutral-50 transition-colors duration-300",
        // The track lights up when its own label is hovered too (`Toggle` is the `group/toggle`).
        "hover:bg-surface-transparent-neutral-75 group-hover/toggle:bg-surface-transparent-neutral-75",
        "data-checked:bg-primary-action data-checked:hover:bg-primary-action data-checked:hover:overlay-surface-transparent-25",
        "data-checked:group-hover/toggle:bg-primary-action data-checked:group-hover/toggle:overlay-surface-transparent-25",
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action",
        "data-disabled:opacity-40 data-disabled:pointer-events-none",
    ],
    {
        variants: {
            size: {
                md: "h-[20px] w-[48px]",
                lg: "h-[24px] w-[56px]",
            },
        },
        defaultVariants: {size: "md"},
    },
)

export const toggleThumbStyles = cva(["block h-full rounded-pill bg-text-on-primary transition-transform duration-300"], {
    variants: {
        size: {
            md: "w-[28px] data-checked:translate-x-[16px]",
            lg: "w-[32px] data-checked:translate-x-[20px]",
        },
    },
    defaultVariants: {size: "md"},
})

export type ToggleVariantProps = VariantProps<typeof toggleStyles>
export type ToggleSize = NonNullable<ToggleVariantProps["size"]>

/** What the switch itself takes — shared by `ToggleBase` and `Toggle`. */
type SwitchProps = {
    /** Figma Size — Medium / Large. */
    size?: ToggleSize
    /** Figma On (controlled). */
    checked?: boolean
    defaultChecked?: boolean
    onCheckedChange?: (checked: boolean) => void
    disabled?: boolean
    /** Form field name (hidden input). */
    name?: string
    /** Form value when on. */
    value?: string
}

export type ToggleBaseProps = Omit<ComponentProps<"span">, "onChange" | "value"> & SwitchProps

export const ToggleBase = forwardRef<HTMLSpanElement, ToggleBaseProps>(
    ({size = "md", checked, defaultChecked, onCheckedChange, disabled, name, value, className, ...props}, ref) => (
        <Switch.Root
            ref={ref}
            checked={checked}
            defaultChecked={defaultChecked}
            onCheckedChange={onCheckedChange ? (next) => onCheckedChange(next) : undefined}
            disabled={disabled}
            name={name}
            value={value}
            className={cn(toggleStyles({size}), className)}
            {...props}
        >
            <Switch.Thumb className={toggleThumbStyles({size})} />
        </Switch.Root>
    ),
)
ToggleBase.displayName = "ToggleBase"

/** Figma: Medium is Body lg / Medium, Large is Body 2xl / Medium. */
const labelType: Record<ToggleSize, string> = {
    md: "body-lg-medium",
    lg: "body-2xl-medium",
}

export type ToggleProps = Omit<ComponentProps<"label">, "onChange"> &
    SwitchProps & {
        /** The visible label. It names the switch, and the whole row is the hit target. */
        label: ReactNode
        /** Which side of the track the label sits on. Default `end`. */
        labelSide?: "start" | "end"
    }

/**
 * Toggle — a switch paired with its label, Figma `Toggle`
 * (On × Hover × Size: Medium · Large).
 *
 * The label is part of the control: clicking it flips the switch, and
 * hovering anywhere on the row hovers both. Its ink follows the state —
 * `text-primary` on, `text-tertiary` off, both easing to `text-secondary`
 * on hover. The ref goes to the switch, so it can be focused.
 */
export const Toggle = forwardRef<HTMLSpanElement, ToggleProps>(
    ({size = "md", checked, defaultChecked, onCheckedChange, disabled, name, value, label, labelSide = "end", className, ...props}, ref) => (
        <label
            className={cn(
                "group/toggle inline-flex w-fit max-w-full cursor-pointer select-none items-start gap-xs transition-colors duration-300",
                labelType[size],
                "text-text-tertiary hover:text-text-secondary",
                "has-[[data-checked]]:text-text-primary has-[[data-checked]]:hover:text-text-secondary",
                disabled && "pointer-events-none",
                labelSide === "start" && "flex-row-reverse",
                className,
            )}
            {...props}
        >
            {/* ⚠️ One line of the label's type tall (`h-lh`), so a label that
                wraps keeps the switch on its FIRST line instead of between the
                lines — the same rule as Checkbox's glyph. */}
            <span className="flex h-lh shrink-0 items-center">
                <ToggleBase
                    ref={ref}
                    size={size}
                    checked={checked}
                    defaultChecked={defaultChecked}
                    onCheckedChange={onCheckedChange}
                    disabled={disabled}
                    name={name}
                    value={value}
                />
            </span>
            <span className={cn("min-w-0", disabled && "opacity-40")}>{label}</span>
        </label>
    ),
)
Toggle.displayName = "Toggle"
