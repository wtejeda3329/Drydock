import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Switch} from '@base-ui/react/switch'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {invalidProps} from '../../../lib/invalidProps'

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
        // `--dd-overlay`: the on track's hover and held overlays fade with its fill (src/styles/base.css).
        "bg-surface-transparent-neutral-50 transition-[color,background-color,border-color,outline-color,--dd-overlay] duration-300",
        // The track lights up when its own label is hovered too (`Toggle` is the `group/toggle`).
        "hover:bg-surface-transparent-neutral-75 group-hover/toggle:bg-surface-transparent-neutral-75",
        // Pressed (src/styles/base.css): one rung past hover, on the track itself or anywhere on its Toggle's row.
        "pressable pressed:duration-100 group-pressed/toggle:duration-100",
        "pressed:bg-surface-transparent-neutral-90 group-pressed/toggle:bg-surface-transparent-neutral-90",
        // Invalid (Tej, 2026-12-11): a `status-error` ring inside the track (the outline is the focus ring's).
        "data-invalid:inset-ring-2 data-invalid:inset-ring-status-error",
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
        "data-disabled:opacity-40 data-disabled:pointer-events-none",
    ],
    {
        variants: {
            size: {
                md: "h-[20px] w-[48px]",
                lg: "h-[24px] w-[56px]",
            },
            /**
             * On: the brand's action colour, or with `generic` (Tej, 2026-10-31) the inverted surface — white in dark
             * mode, ink in light, as a generic primary Button — for internal tools and text-heavy pages.
             */
            generic: {
                false: [
                    "data-checked:bg-primary-action data-checked:hover:bg-primary-action data-checked:hover:overlay-surface-transparent-25",
                    "data-checked:group-hover/toggle:bg-primary-action data-checked:group-hover/toggle:overlay-surface-transparent-25",
                    "data-checked:pressed:bg-primary-action data-checked:pressed:overlay-surface-transparent-50",
                    "data-checked:group-pressed/toggle:bg-primary-action data-checked:group-pressed/toggle:overlay-surface-transparent-50",
                ],
                true: [
                    "data-checked:bg-surface-elevation-0-inverted data-checked:hover:bg-surface-elevation-0-inverted data-checked:hover:overlay-surface-transparent-primary-25",
                    "data-checked:group-hover/toggle:bg-surface-elevation-0-inverted data-checked:group-hover/toggle:overlay-surface-transparent-primary-25",
                    "data-checked:pressed:bg-surface-elevation-0-inverted data-checked:pressed:overlay-surface-transparent-primary-50",
                    "data-checked:group-pressed/toggle:bg-surface-elevation-0-inverted data-checked:group-pressed/toggle:overlay-surface-transparent-primary-50",
                ],
            },
        },
        defaultVariants: {size: "md", generic: false},
    },
)

export const toggleThumbStyles = cva(["block h-full rounded-pill transition-transform duration-300"], {
    variants: {
        size: {
            md: "w-[28px] data-checked:translate-x-[16px]",
            lg: "w-[32px] data-checked:translate-x-[20px]",
        },
        /** The thumb in the ink that reads on the track's "on" colour. */
        generic: {
            false: "bg-text-on-primary",
            true: "bg-text-primary-inverted",
        },
    },
    defaultVariants: {size: "md", generic: false},
})

export type ToggleVariantProps = VariantProps<typeof toggleStyles>
export type ToggleSize = NonNullable<ToggleVariantProps["size"]>

/** What the switch itself takes — shared by `ToggleBase` and `Toggle`. */
type SwitchProps = {
    /** Figma Size — Medium / Large. */
    size?: ToggleSize
    /** Neutral "on" instead of the brand's, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    /** Figma On (controlled). */
    checked?: boolean
    defaultChecked?: boolean
    onCheckedChange?: (checked: boolean) => void
    disabled?: boolean
    /** Failed a form's check: a `status-error` ring in the track (and the label in it, on a `Toggle`). Inside a Base UI
        `Field`, its own validity does it. */
    invalid?: boolean
    /** Form field name (hidden input). */
    name?: string
    /** Form value when on. */
    value?: string
}

export type ToggleBaseProps = Omit<ComponentProps<"span">, "onChange" | "value"> & SwitchProps

export const ToggleBase = forwardRef<HTMLSpanElement, ToggleBaseProps>(
    ({size = "md", generic = false, checked, defaultChecked, onCheckedChange, disabled, invalid, name, value, className, ...props}, ref) => (
        <Switch.Root
            ref={ref}
            {...invalidProps(invalid)}
            checked={checked}
            defaultChecked={defaultChecked}
            onCheckedChange={onCheckedChange ? (next) => onCheckedChange(next) : undefined}
            disabled={disabled}
            name={name}
            value={value}
            className={cn(toggleStyles({size, generic}), className)}
            {...props}
        >
            <Switch.Thumb className={toggleThumbStyles({size, generic})} />
        </Switch.Root>
    ),
)
ToggleBase.displayName = "ToggleBase"

/** Figma: Medium is Body lg / Medium, Large is Body 2xl / Medium. */
const labelType: Record<ToggleSize, string> = {
    md: "body-sm-medium",
    lg: "body-lg-medium",
}

/** What a `Toggle` hands its switch, not its row: what assistive tech reads and what focus reaches. */
type ToggleSwitchElementProps = Pick<
    ComponentProps<"span">,
    "id" | "title" | "onFocus" | "onBlur" | Extract<keyof ComponentProps<"span">, `aria-${string}`>
>
const SWITCH_KEYS = new Set(["id", "title", "onFocus", "onBlur"])

/** A Toggle's own HTML props, split: `aria-*`, `id`, `title`, `onFocus` and `onBlur` for the switch, the rest for the row. */
function splitToggleProps(props: Record<string, unknown>) {
    const forSwitch: Record<string, unknown> = {}
    const forRow: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(props)) (key.startsWith("aria-") || SWITCH_KEYS.has(key) ? forSwitch : forRow)[key] = value
    return {forSwitch: forSwitch as ToggleSwitchElementProps, forRow: forRow as ComponentProps<"label">}
}

export type ToggleProps = Omit<ComponentProps<"label">, "onChange" | keyof ToggleSwitchElementProps> &
    ToggleSwitchElementProps &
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
 * on hover. The ref goes to the switch, so it can be focused, and so do
 * `aria-*` (an `aria-describedby` is read with the switch), `id` (Base UI
 * puts it on the switch's form input, for a `<label htmlFor>`), `title`,
 * `onFocus` and `onBlur`. `className`, `style`, `data-*` and the other
 * handlers stay on the row (the `<label>`), which owns the layout.
 */
export const Toggle = forwardRef<HTMLSpanElement, ToggleProps>(
    ({size = "md", generic = false, checked, defaultChecked, onCheckedChange, disabled, invalid, name, value, label, labelSide = "end", className, ...props}, ref) => {
        const {forSwitch, forRow} = splitToggleProps(props)
        return (
            <label
                className={cn(
                    "group/toggle inline-flex w-fit max-w-full cursor-pointer select-none items-start gap-xs transition-colors duration-300",
                    labelType[size],
                    "text-text-tertiary hover:text-text-secondary",
                    "has-[[data-checked]]:text-text-primary has-[[data-checked]]:hover:text-text-secondary",
                    // Held: the ink one step past hover. Invalid: `status-error`, as a TextField's label.
                    "pressable pressed:duration-100 pressed:text-text-primary has-[[data-checked]]:pressed:text-text-primary",
                    "has-[[data-invalid]]:text-status-error has-[[data-invalid]]:hover:text-status-error has-[[data-invalid]]:pressed:text-status-error",
                    // Disabled by its own prop or by a Base UI Field / Fieldset (the switch carries `data-disabled`).
                    disabled && "pointer-events-none",
                    "has-[[data-disabled]]:pointer-events-none",
                    labelSide === "start" && "flex-row-reverse",
                    className,
                )}
                {...forRow}
                // `title` stays on the row as well, so its tooltip still shows over the whole row; on the switch it's read.
                title={forSwitch.title}
            >
                {/* ⚠️ One line of the label's type tall (`h-lh`), so a label that
                    wraps keeps the switch on its FIRST line instead of between the
                    lines — the same rule as Checkbox's glyph. */}
                <span className="flex h-lh shrink-0 items-center">
                    <ToggleBase
                        ref={ref}
                        size={size}
                        generic={generic}
                        checked={checked}
                        defaultChecked={defaultChecked}
                        onCheckedChange={onCheckedChange}
                        disabled={disabled}
                        invalid={invalid}
                        name={name}
                        value={value}
                        {...forSwitch}
                    />
                </span>
                <span className={cn("min-w-0 group-has-[[data-disabled]]/toggle:opacity-40", disabled && "opacity-40")}>{label}</span>
            </label>
        )
    },
)
Toggle.displayName = "Toggle"
