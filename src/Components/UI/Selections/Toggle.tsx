import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Switch} from '@base-ui/react/switch'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * Toggle — mirrors the Figma `Toggle` set 1:1
 * (On × State: Default · Hover · Disabled × Size: Medium · Large).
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
 * opacity. There is no label in Figma — pass `aria-label`, or use `label`
 * to render one beside the track.
 */
export const toggleStyles = cva(
    [
        "group relative inline-flex shrink-0 items-center rounded-pill p-3xs cursor-pointer select-none outline-none",
        "bg-surface-transparent-neutral-50 transition-colors duration-300",
        "hover:bg-surface-transparent-neutral-75",
        "data-checked:bg-primary-action data-checked:hover:bg-primary-action data-checked:hover:overlay-surface-transparent-25",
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

export type ToggleProps = Omit<ComponentProps<"span">, "onChange" | "value"> & {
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
    /** Optional visible label, rendered beside the track and wired to it. */
    label?: ReactNode
    /** Which side of the track the label sits on. */
    labelSide?: "start" | "end"
}

export const Toggle = forwardRef<HTMLSpanElement, ToggleProps>(
    ({size = "md", checked, defaultChecked, onCheckedChange, disabled, name, value, label, labelSide = "end", className, ...props}, ref) => {
        const control = (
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
        )
        if (label == null) return control
        return (
            <label className={cn("inline-flex items-center gap-xs body-lg-medium text-text-primary", disabled && "opacity-40", labelSide === "start" && "flex-row-reverse")}>
                {control}
                <span>{label}</span>
            </label>
        )
    },
)
Toggle.displayName = "Toggle"
