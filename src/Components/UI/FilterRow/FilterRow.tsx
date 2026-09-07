import {type ComponentProps, forwardRef, useMemo} from 'react'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import {cn} from '../../../lib/cn'
import {type ChipSize, FilterRowContext} from '../Chip/Chip'

/**
 * FilterRow — mirrors the Figma `Filter Row` component (Size: Small / Medium / Large).
 *
 * A horizontal toggle group of `Chip`s. The row owns selection (single or
 * multiple), sizes every chip, and — as in Figma — shows a trailing × on the
 * selected chips. Built on Radix ToggleGroup: arrow keys move between chips,
 * Space/Enter toggles, and `disabled` disables the whole row.
 *
 * Figma applies the Mist Shadow md effect to the row frame. A CSS box-shadow on
 * a transparent row would draw a rectangle, so the row hands the effect to each
 * chip (`elevated`), which is how Figma rasterizes it.
 */
export type FilterRowProps = Omit<ComponentProps<"div">, "defaultValue" | "dir"> & {
    /** Figma Size — sizes every chip in the row. */
    size?: ChipSize
    /** `multiple` (default) lets several chips be selected; `single` behaves like a radio group. */
    selection?: "single" | "multiple"
    /** Controlled selected values. */
    value?: string[]
    /** Initial selected values (uncontrolled). */
    defaultValue?: string[]
    onValueChange?: (value: string[]) => void
    /** Selected chips show a trailing ×. Default true (Figma). */
    dismissible?: boolean
    /** Chips get the mist shadow + backdrop blur. Default true (Figma). */
    elevated?: boolean
    /** Disables every chip in the row. */
    disabled?: boolean
}

export const FilterRow = forwardRef<HTMLDivElement, FilterRowProps>(
    (
        {size = "md", selection = "multiple", value, defaultValue, onValueChange, dismissible = true, elevated = true, disabled, className, children, ...props},
        ref,
    ) => {
        const context = useMemo(() => ({size, dismissible, elevated}), [size, dismissible, elevated])
        const shared = {
            ref,
            disabled,
            orientation: "horizontal" as const,
            className: cn("flex flex-nowrap items-center gap-xs", className),
            ...props,
        }

        return (
            <FilterRowContext.Provider value={context}>
                {selection === "single" ? (
                    <ToggleGroup.Root
                        type="single"
                        value={value === undefined ? undefined : (value[0] ?? "")}
                        defaultValue={defaultValue?.[0]}
                        onValueChange={(next) => onValueChange?.(next ? [next] : [])}
                        {...shared}
                    >
                        {children}
                    </ToggleGroup.Root>
                ) : (
                    <ToggleGroup.Root type="multiple" value={value} defaultValue={defaultValue} onValueChange={onValueChange} {...shared}>
                        {children}
                    </ToggleGroup.Root>
                )}
            </FilterRowContext.Provider>
        )
    },
)

FilterRow.displayName = "FilterRow"
