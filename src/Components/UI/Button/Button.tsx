import {type ComponentProps, forwardRef} from 'react'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {SpinnerGapIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {CJLightsInline} from '../../Brand/CJLights/CJLightsInline'

const buttonStyles = cva(
    ["inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action disabled:opacity-50 disabled:pointer-events-none transition-all duration-300 cursor-pointer"],
    {
        variants: {
            hierarchy: {
                primary: "bg-primary-action text-text-on-primary hover:bg-primary-action-hover",
                secondary: "bg-transparent border border-primary-action text-primary-action hover:bg-primary-action/10 hover:text-primary-action-hover",
                tertiary: "bg-transparent text-primary-action hover:bg-primary-action/10 hover:text-primary-action-hover",
                textOnly: "bg-transparent text-primary-action hover:text-primary-action-hover",
            },
            size: {
                xl: "py-md px-2xl gap-xs header-lg-medium rounded-button-sm hover:rounded-button-3xs",
                lg: "py-sm px-lg gap-xs header-md-medium rounded-button-xs hover:rounded-button-3xs",
                md: "p-sm gap-2xs header-sm-medium rounded-button-xs hover:rounded-button-3xs",
                sm: "p-sm gap-3xs body-md rounded-button-3xs hover:rounded-button-sharp",
            },
            pill: {
                true: "rounded-pill!",
                false: "",
            },
            generic: {
                true: "",
                false: "",
            },
            fullWidth: {
                true: "w-full",
                false: "",
            },
            destructive: {
                true: "",
                false: "",
            },
            iconOnly: {
                true: "aspect-square",
                false: "",
            },
        },
        compoundVariants: [
            // iconOnly: equalize padding so button is square
            {iconOnly: true, size: "xl", className: "px-md!"},
            {iconOnly: true, size: "lg", className: "px-sm!"},
            // md and sm already use p-sm (equal all sides), no override needed
            // destructive
            {destructive: true, hierarchy: "primary", className: "bg-status-error-inverted! text-text-primary-inverted! hover:bg-status-error!"},
            {destructive: true, hierarchy: "secondary", className: "border-status-error-inverted! text-status-error-inverted! hover:bg-status-error/20!"},
            {destructive: true, hierarchy: "tertiary", className: "text-status-error-inverted! hover:bg-status-error/20!"},
            {hierarchy: "textOnly", size: "xl", className: "p-0!"},
            {hierarchy: "textOnly", size: "lg", className: "p-0!"},
            {hierarchy: "textOnly", size: "md", className: "p-0!"},
            {hierarchy: "textOnly", size: "sm", className: "p-0!"},
            {destructive: true, hierarchy: "textOnly", className: "text-status-error-inverted! hover:text-status-error!"},
            // generic — white/inverted button for use on dark brand surfaces
            {generic: true, hierarchy: "primary", className: "bg-surface-elevation-0-inverted! text-text-primary-inverted! hover:bg-surface-elevation-0-inverted/80!"},
            {generic: true, hierarchy: "secondary", className: "border-surface-elevation-0-inverted! text-surface-elevation-0-inverted! hover:bg-surface-elevation-0-inverted/10!"},
            {generic: true, hierarchy: "tertiary", className: "text-surface-elevation-0-inverted! hover:bg-surface-elevation-0-inverted/10! rounded-pill!"},
        ],
        defaultVariants: {
            hierarchy: "primary",
            size: "md",
            pill: false,
            generic: false,
            fullWidth: false,
            destructive: false,
            iconOnly: false,
        },
    }
)

const iconSizeMap = {xl: 32, lg: 24, md: 20, sm: 14} as const

type IconOnlyProps = {
    iconOnly: true
    'aria-label': string
}

type DefaultProps = {
    iconOnly?: false | null
    'aria-label'?: string
}

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonStyles> & {
    leadingIcon?: Icon
    trailingIcon?: Icon
    iconWeight?: IconWeight
    loading?: boolean
} & (IconOnlyProps | DefaultProps)

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({hierarchy, size, pill, generic, fullWidth, destructive, iconOnly, loading, leadingIcon: LeadingIcon, trailingIcon: TrailingIcon, iconWeight = "regular", className, children, ...props}, ref) => {
        const iconSize = iconSizeMap[size ?? "md"]
        return (
            <button
                ref={ref}
                disabled={loading || props.disabled}
                className={cn(buttonStyles({hierarchy, size, pill, generic, fullWidth, destructive, iconOnly}), className)}
                {...props}
            >
                {loading ? (
                    <>
                        <span className="dd-loader-default inline-flex">
                            <SpinnerGapIcon size={iconSize} className="animate-spin" />
                        </span>
                        <CJLightsInline
                            className="dd-loader-cj hidden"
                            style={{height: iconSize}}
                        />
                    </>
                ) : (
                    <>
                        {LeadingIcon && <LeadingIcon size={iconSize} weight={iconWeight} />}
                        {!iconOnly && children}
                        {TrailingIcon && <TrailingIcon size={iconSize} weight={iconWeight} />}
                    </>
                )}
            </button>
        )
    }
)

Button.displayName = "Button"
