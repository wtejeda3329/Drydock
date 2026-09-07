import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Tabs as BaseTabs} from '@base-ui/react/tabs'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {type TabSize, type TabValue, useTabBar} from './Tabs'

/**
 * ToolTab — mirrors the Figma `ToolTab` set 1:1 (State × Size).
 *
 * A pill tab with a big leading icon: the tool-palette flavour of a tab.
 * State comes from Base UI (`data-active`) plus `:hover`. Sizes (Figma
 * Large / Medium / Small → `lg` / `md` / `sm`) set padding, the Brand Label
 * Text style and the icon sizes (leading 40 / 32 / 20, trailing 28 / 24 / 16).
 *
 * Lives in a `ToolTabBar` or `SegmentedControl`, which hand it size, whether
 * to stretch, and whether the label shows only while active. While no label is
 * visible the leading icon's box is at least one line of label text in both
 * directions, so icon-only tabs are circles the same height as labelled ones
 * (Small: 48, not 44).
 */
export const toolTabStyles = cva(
    [
        "group inline-flex items-center justify-center whitespace-nowrap cursor-pointer select-none",
        "rounded-pill text-surface-transparent-primary-action-50",
        "transition-all duration-300",
        "hover:bg-surface-transparent-primary-action-10 hover:text-primary-contrast",
        "data-active:bg-surface-primary-elevation-4 data-active:text-primary-contrast data-active:hover:bg-surface-primary-elevation-4",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action",
        "data-disabled:opacity-40 data-disabled:text-text-disabled data-disabled:pointer-events-none",
    ],
    {
        variants: {
            size: {
                lg: "p-md gap-xs label-lg",
                md: "p-sm gap-xs label-md",
                sm: "p-sm gap-2xs label-sm",
            },
            stretch: {
                true: "flex-1 min-w-0",
                false: "shrink-0",
            },
        },
        defaultVariants: {
            size: "lg",
            stretch: false,
        },
    },
)

export type ToolTabVariantProps = VariantProps<typeof toolTabStyles>

/** Phosphor icon sizes per tab size (Figma: leading 40 / 32 / 20, trailing 28 / 24 / 16). */
export const toolTabIconSize: Record<TabSize, number> = {lg: 40, md: 32, sm: 20}
export const toolTabTrailingIconSize: Record<TabSize, number> = {lg: 28, md: 24, sm: 16}

type Labelled = {children: ReactNode; "aria-label"?: string}
type IconOnly = {children?: undefined; "aria-label": string}

export type ToolTabProps = Omit<ComponentProps<"button">, "value" | "children"> & {
    /** Identifies the tab; matches a `TabPanel` value. */
    value: TabValue
    /** Figma Size. Inside a bar defaults to the bar's size. */
    size?: TabSize | null
    icon?: Icon
    trailingIcon?: Icon
    iconWeight?: IconWeight
} & (Labelled | IconOnly)

export const ToolTab = forwardRef<HTMLButtonElement, ToolTabProps>(
    ({value, size, icon: LeadingIcon, trailingIcon: TrailingIcon, iconWeight = "regular", className, children, ...props}, ref) => {
        const bar = useTabBar()
        const resolvedSize = size ?? bar?.size ?? "lg"
        const labelOnlyWhenActive = bar?.labels === "active"
        return (
            <BaseTabs.Tab
                ref={ref}
                value={value}
                className={cn(toolTabStyles({size: resolvedSize, stretch: bar?.stretch ?? false}), className)}
                {...props}
            >
                {LeadingIcon && (
                    <LeadingIcon
                        size={toolTabIconSize[resolvedSize]}
                        weight={iconWeight}
                        className={cn(
                            // Never shorter than a line of label text, so icon-only tabs match labelled ones (Small: 48).
                            "min-h-[1lh]",
                            // …and as wide as that line while no label is visible, so an icon-only tab is a circle.
                            children == null ? "min-w-[1lh]" : labelOnlyWhenActive ? "min-w-[1lh] group-data-active:min-w-auto" : undefined,
                        )}
                    />
                )}
                {children != null && (
                    <span className={labelOnlyWhenActive ? "sr-only group-data-active:not-sr-only" : undefined}>{children}</span>
                )}
                {TrailingIcon && <TrailingIcon size={toolTabTrailingIconSize[resolvedSize]} weight={iconWeight} />}
            </BaseTabs.Tab>
        )
    },
)
ToolTab.displayName = "ToolTab"
