import {forwardRef, type ComponentProps, type ReactNode} from 'react'
import {Checkbox as BaseCheckbox} from '@base-ui/react/checkbox'
import {Radio as BaseRadio} from '@base-ui/react/radio'
import {CheckSquareIcon, CircleIcon, MinusSquareIcon, RadioButtonIcon, SquareIcon} from '@phosphor-icons/react'
import {cn} from '../../../lib/cn'
import {menuItemGlyphSize, type MenuItemSize} from './MenuItem'

/**
 * Checkbox — a standalone checkbox and its label.
 *
 * ⚠️ This is NOT `MenuItem type="checkbox"`, and the difference is the whole
 * reason it exists. A `MenuItem` is a full-bleed ROW: it fills its container,
 * carries a hover WASH and a selected WASH, and rounds to a pill. All of
 * that is right inside a menu, where the row is the hit target and the wash
 * is how a menu shows its highlight — and all of it is wrong on a form,
 * where a checkbox sitting in a tinted pill reads as a selected menu option
 * rather than as a box somebody ticked (Tej, 2026-09-24).
 *
 * So: the same mark, none of the row. It hugs its content, the label is the
 * hit target, and the only thing that changes on hover is the ink.
 *
 * ★ On a touch screen it is never under a thumb's 44 (Tej, 2026-12-10, "44
 * Under a Finger", as MenuItem rows since 12-08): the control GROWS, it doesn't
 * take a bigger invisible hit area, because checkboxes stack and their areas
 * would overlap. The glyph and label sit in an inner box centred in the 44, so
 * a one-line control gains equal room above and below and a wrapping label,
 * already taller, gains none. A mouse keeps the old size.
 *
 * ★ `indeterminate` draws a filled minus-square (Tej, 2026-12-10, "Draw the
 * Mixed Mark"): it said "mixed" to a screen reader and showed an empty box.
 *
 * Reach for `MenuItem` when the row IS inside a menu.
 */
export type CheckboxSize = MenuItemSize

const labelStyles: Record<CheckboxSize, string> = {
    sm: "body-sm",
    md: "body-md",
    lg: "body-lg",
    display: "header-2xl-medium",
}

const shared = [
    "group inline-flex w-fit max-w-full cursor-pointer select-none items-center text-left pointer-coarse:min-h-11",
    "text-text-secondary transition-colors duration-300 hover:text-text-primary",
    "data-checked:text-text-primary",
    "disabled:pointer-events-none disabled:opacity-40 data-disabled:pointer-events-none data-disabled:opacity-40",
    // ⚠️ The ring is on the whole control, not on the glyph alone: the label
    // is part of the hit target, so it should be part of what focus shows.
    "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:rounded-xs focus-visible:outline-primary-ink",
]

/**
 * The glyph sits on the first line of a wrapping label, not in the middle of it.
 *
 * ⚠️ The box is exactly one line of the LABEL'S type (`h-lh` with the label's
 * text style), so the glyph centres on that line in every brand and density.
 * It used to be a fixed 27px, which is one line of 18px type at 1.5: wherever
 * the label's line was shorter (CombJelly's body-md is 16px, so 24px) the
 * glyph sat 1.5px low and the text read as too high.
 */
function glyphBox(size: CheckboxSize) {
    return cn("flex h-lh shrink-0 items-center", labelStyles[size])
}

/** The marked glyph's ink: the brand's, or neutral when `generic`. */
const ink = (generic: boolean) => (generic ? "text-text-primary" : "text-primary-ink")

/** Glyph and label, the glyph on the label's first line; centred in the control, which is 44 tall under a finger. */
const content = "flex min-w-0 items-start gap-2xs"

export type CheckboxProps = Omit<ComponentProps<typeof BaseCheckbox.Root>, "render"> & {
    size?: CheckboxSize
    /** A neutral check instead of the brand's, for internal tools and text-heavy pages (Tej, 2026-10-31). */
    generic?: boolean
    children?: ReactNode
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
    ({size = "md", generic = false, className, children, ...props}, ref) => {
        const glyph = menuItemGlyphSize[size].leading
        return (
            <BaseCheckbox.Root ref={ref} className={cn(shared, className)} {...props}>
                <span className={content}>
                    <span aria-hidden className={glyphBox(size)}>
                        <SquareIcon size={glyph} weight="light" className="shrink-0 group-data-checked:hidden group-data-indeterminate:hidden" />
                        <CheckSquareIcon size={glyph} weight="fill" className={cn("hidden shrink-0 group-data-checked:block group-data-indeterminate:hidden", ink(generic))} />
                        <MinusSquareIcon data-mixed-mark size={glyph} weight="fill" className={cn("hidden shrink-0 group-data-indeterminate:block", ink(generic))} />
                    </span>
                    {children != null && <span className={cn("min-w-0", labelStyles[size])}>{children}</span>}
                </span>
            </BaseCheckbox.Root>
        )
    },
)
Checkbox.displayName = "Checkbox"

/**
 * Radio — one of many. ⚠️ Put these inside a Base UI `RadioGroup`, or use
 * `MenuItemGroup` for the menu-row version: a lone radio is a checkbox that
 * cannot be unchecked.
 */
export type RadioProps = Omit<ComponentProps<typeof BaseRadio.Root>, "render"> & {
    size?: CheckboxSize
    /** A neutral check instead of the brand's, for internal tools and text-heavy pages (Tej, 2026-10-31). */
    generic?: boolean
    children?: ReactNode
}

export const Radio = forwardRef<HTMLButtonElement, RadioProps>(
    ({size = "md", generic = false, className, children, ...props}, ref) => {
        const glyph = menuItemGlyphSize[size].leading
        return (
            <BaseRadio.Root ref={ref} className={cn(shared, className)} {...props}>
                <span className={content}>
                    <span aria-hidden className={glyphBox(size)}>
                        <CircleIcon size={glyph} weight="light" className="shrink-0 group-data-checked:hidden" />
                        <RadioButtonIcon size={glyph} weight="fill" className={cn("hidden shrink-0 group-data-checked:block", ink(generic))} />
                    </span>
                    {children != null && <span className={cn("min-w-0", labelStyles[size])}>{children}</span>}
                </span>
            </BaseRadio.Root>
        )
    },
)
Radio.displayName = "Radio"
