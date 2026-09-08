import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Field} from '@base-ui/react/field'
import {Input} from '@base-ui/react/input'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {InfoIcon, WarningCircleIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {Tooltip} from '../Tooltip/Tooltip'

/**
 * TextField — mirrors the Figma `Text Field` set 1:1
 * (Size: Small · Medium · Large · Display × State: Rest · Hover · Active ·
 * Error · Disabled × Value), with the optional label, label tooltip, leading /
 * trailing icons and helper / error text.
 *
 * Built on Base UI Field + Input: the label is wired to the input, helper text
 * becomes its description, the error is announced, and the root exposes
 * `data-focused` / `data-invalid` / `data-disabled` / `data-filled`, which the
 * box styles read (Figma Active = focused, Error = invalid).
 *
 * The box is `surface-transparent-primary-10` with a `stroke-primary` outline
 * and `corner-sm`; hover lifts the fill to `-25` and the outline to
 * `surface-transparent-primary-action-50` (Tej 2026-09-07); while focused the hover
 * treatment is suppressed so the active state reads even with the pointer still
 * over the box, and focus turns the outline
 * `primary-action`, error turns it `status-error` (and the label, with a
 * warning icon). Sizes set the text style (body lg / xl / 2xl medium, display
 * sm medium) and icon sizes; Display also widens padding and corners.
 */
export const textFieldBoxStyles = cva(
    [
        "group/box flex items-center w-full rounded-sm border border-stroke-primary bg-surface-transparent-primary-10",
        "px-md py-density-md transition-all duration-300",
        "hover:bg-surface-transparent-primary-25 hover:border-surface-transparent-primary-action-50",
        // Active beats hover: the pointer is still over the box after the click, so the rest fill and the action outline must win.
        "group-data-focused:bg-surface-transparent-primary-10! group-data-focused:border-primary-action! data-focused:bg-surface-transparent-primary-10! data-focused:border-primary-action!",
        "group-data-invalid:border-status-error",
    ],
    {
        variants: {
            size: {
                sm: "gap-2xs body-lg-medium",
                md: "gap-2xs body-xl-medium",
                lg: "gap-2xs body-2xl-medium",
                display: "gap-xs px-xl rounded-md display-sm-medium",
            },
        },
        defaultVariants: {size: "md"},
    },
)

export type TextFieldVariantProps = VariantProps<typeof textFieldBoxStyles>
export type TextFieldSize = NonNullable<TextFieldVariantProps["size"]>

/** Phosphor icon sizes per size (Figma: leading 16 / 18 / 20 / 28, trailing 18 / 20 / 20 / 28). */
export const textFieldIconSize: Record<TextFieldSize, {leading: number; trailing: number}> = {
    sm: {leading: 16, trailing: 18},
    md: {leading: 18, trailing: 20},
    lg: {leading: 20, trailing: 20},
    display: {leading: 28, trailing: 28},
}

export type TextFieldProps = Omit<ComponentProps<"input">, "size" | "value" | "defaultValue" | "onChange"> & {
    /** Figma Size. */
    size?: TextFieldSize
    /** Label above the box. */
    label?: ReactNode
    /** Info icon beside the label that shows this in a tooltip. */
    tooltip?: ReactNode
    /** Helper text under the box. Replaced by `error` while there is one. */
    helper?: ReactNode
    /** Error message under the box; also puts the field in its Error state. */
    error?: ReactNode
    /** Force the Error state without a message. */
    invalid?: boolean
    icon?: Icon
    trailingIcon?: Icon
    iconWeight?: IconWeight
    value?: string
    defaultValue?: string
    /** Fires with the new string value. */
    onValueChange?: (value: string) => void
    /** Class for the outer field (label + box + helper). `className` goes to the box. */
    fieldClassName?: string
    /** Extra props for the box element (e.g. `data-hover` / `data-focused` to render a state statically). */
    boxProps?: ComponentProps<"div">
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
    (
        {
            size = "md",
            label,
            tooltip,
            helper,
            error,
            invalid,
            icon: LeadingIcon,
            trailingIcon: TrailingIcon,
            iconWeight = "light",
            value,
            defaultValue,
            onValueChange,
            disabled,
            name,
            required,
            className,
            fieldClassName,
            boxProps,
            ...inputProps
        },
        ref,
    ) => {
        const isInvalid = Boolean(error) || Boolean(invalid)
        const icons = textFieldIconSize[size]
        return (
            <Field.Root
                disabled={disabled}
                invalid={isInvalid}
                name={name}
                className={cn("group flex w-full flex-col gap-xs data-disabled:opacity-40 data-disabled:pointer-events-none", fieldClassName)}
            >
                {label != null && (
                    <Field.Label className="flex items-center gap-2xs header-sm-medium text-text-tertiary data-invalid:text-status-error">
                        {isInvalid && <WarningCircleIcon size={14} weight="regular" aria-hidden />}
                        {label}
                        {tooltip != null && (
                            <Tooltip content={tooltip} side="bottom" openOnClick>
                                <span tabIndex={0} role="img" aria-label="More information" className="inline-flex cursor-help rounded-xs outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary-action">
                                    <InfoIcon size={14} weight="regular" />
                                </span>
                            </Tooltip>
                        )}
                    </Field.Label>
                )}
                <div {...boxProps} className={cn(textFieldBoxStyles({size}), className, boxProps?.className)}>
                    {LeadingIcon && <LeadingIcon size={icons.leading} weight={iconWeight} className="shrink-0 text-text-tertiary" aria-hidden />}
                    <Input
                        ref={ref}
                        value={value}
                        defaultValue={defaultValue}
                        onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
                        required={required}
                        className="min-w-0 flex-1 bg-transparent text-text-primary outline-none placeholder:text-text-tertiary caret-primary-action"
                        {...inputProps}
                    />
                    {TrailingIcon && <TrailingIcon size={icons.trailing} weight={iconWeight} className="shrink-0 text-text-tertiary" aria-hidden />}
                </div>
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
TextField.displayName = "TextField"
