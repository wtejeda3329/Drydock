import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {type TabSize, type TabValue, useTabBar} from './Tabs'

/**
 * ClassicTab — mirrors the Figma `ClassicTab` set 1:1 (State × Size).
 *
 * The underlined text tab. Vertical padding is the `density-md` token (so the
 * bar breathes with density); there is no horizontal padding — the bar
 * spaces tabs with its gap. Default is `text-tertiary`, hover and active are
 * `text-primary`, and the active tab draws a 2px `primary-action` underline
 * as a pseudo-element so every state is the same height (Figma 56 / 62 / 68).
 * Inside a `ClassicTabBar` the bar's sliding indicator draws the underline
 * instead. Optional leading / trailing icons: 16 / 20 / 24.
 */
export const classicTabStyles = cva(
    [
        "group relative inline-flex items-center justify-center whitespace-nowrap cursor-pointer select-none",
        "py-density-md text-text-tertiary transition-colors duration-300",
        "after:absolute after:inset-x-0 after:bottom-0 after:h-0 after:border-b-2 after:border-transparent after:transition-colors after:duration-300",
        "hover:text-text-primary",
        "data-active:text-text-primary",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-action focus-visible:rounded-xs",
        "data-disabled:opacity-40 data-disabled:pointer-events-none",
    ],
    {
        variants: {
            size: {
                lg: "gap-2xs label-lg",
                md: "gap-2xs label-md",
                sm: "gap-2xs label-sm",
            },
            /** False inside a bar whose sliding indicator draws the underline instead. */
            ownUnderline: {
                true: "data-active:after:border-primary-action",
                false: "",
            },
        },
        defaultVariants: {size: "sm", ownUnderline: true},
    },
)

export type ClassicTabVariantProps = VariantProps<typeof classicTabStyles>

/** Phosphor icon size per tab size (Figma: 24 / 20 / 16). */
export const classicTabIconSize: Record<TabSize, number> = {lg: 24, md: 20, sm: 16}

export type ClassicTabProps = Omit<ComponentProps<"button">, "value"> & {
    /** Identifies the tab; matches a `TabPanel` value. */
    value: TabValue
    /** Figma Size. Inside a bar defaults to the bar's size. */
    size?: TabSize | null
    icon?: Icon
    trailingIcon?: Icon
    iconWeight?: IconWeight
    children: ReactNode
}

export const ClassicTab = forwardRef<HTMLButtonElement, ClassicTabProps>(
    ({value, size, icon: LeadingIcon, trailingIcon: TrailingIcon, iconWeight = "light", className, children, ...props}, ref) => {
        const bar = useTabBar()
        // The bar context is typed for the widest set (Tool Tab Bar has an Xs);
        // Classic has no Xs in Figma, so treat it as Small.
        const fromBar = bar?.size === "xs" ? "sm" : bar?.size
        const resolvedSize = size ?? fromBar ?? "sm"
        const iconSize = classicTabIconSize[resolvedSize]
        return (
            <BaseTabs.Tab ref={ref} value={value} className={cn(classicTabStyles({size: resolvedSize, ownUnderline: !bar?.indicator}), className)} {...props}>
                {LeadingIcon && <LeadingIcon size={iconSize} weight={iconWeight} />}
                {children}
                {TrailingIcon && <TrailingIcon size={iconSize} weight={iconWeight} />}
            </BaseTabs.Tab>
        )
    },
)
ClassicTab.displayName = "ClassicTab"
