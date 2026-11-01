import {type ComponentProps, forwardRef, useMemo} from 'react'
import {ToggleGroup} from '@base-ui/react/toggle-group'
import {cn} from '../../../lib/cn'
import {type ChipSize, FilterRowContext} from '../Chip/Chip'

/**
 * FilterRow — mirrors the Figma `Filter Row` component (Size: Small / Medium / Large).
 *
 * A horizontal toggle group of `Chip`s. The row owns selection (single or
 * multiple), sizes every chip, and — as in Figma — shows a trailing × on the
 * selected chips. Built on Base UI ToggleGroup: arrow keys move between chips,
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
    /** Neutral chips instead of brand-tinted, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    /** Disables every chip in the row. */
    disabled?: boolean
}

export const FilterRow = forwardRef<HTMLDivElement, FilterRowProps>(
    (
        {size = "md", selection = "multiple", value, defaultValue, onValueChange, dismissible = true, elevated = true, generic = false, disabled, className, children, ...props},
        ref,
    ) => {
        const context = useMemo(() => ({size, dismissible, elevated, generic}), [size, dismissible, elevated, generic])
        return (
            <FilterRowContext.Provider value={context}>
                <ToggleGroup
                    ref={ref}
                    multiple={selection === "multiple"}
                    value={value}
                    defaultValue={defaultValue}
                    onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
                    disabled={disabled}
                    orientation="horizontal"
                    className={cn("flex flex-nowrap items-center gap-xs", className)}
                    {...props}
                >
                    {children}
                </ToggleGroup>
            </FilterRowContext.Provider>
        )
    },
)

FilterRow.displayName = "FilterRow"
