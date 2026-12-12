import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {Button, type ButtonVariantProps} from '../Button/Button'
import {Tooltip, type TooltipSide} from '../Tooltip/Tooltip'

/**
 * IconButton — the Figma `IconButton` component set
 * (Hierarchy × State × Size × Destructive × Generic × Circle).
 *
 * A square Button with a single icon and no label, as wide as its size is tall
 * on the control scale (xl 64 · lg 56 · md 48 · sm 40 · xs 32 · 2xs 24), and
 * never squeezed narrower. `circle` is Figma's Circle variant (fully round, never
 * contracts on hover). `aria-label` is required — there is no visible text —
 * and doubles as a `Tooltip` on hover / focus, so sighted users see the label
 * the button would have had. It prefers the bottom side (Tej's ruling for
 * unlabelled controls) and flips when that collides. Pass `tooltip` to show
 * something else, `tooltipSide` to move it, or `tooltip={false}` to opt out.
 */
export type IconButtonProps = Omit<ComponentProps<"button">, "children" | "aria-label"> &
    Pick<ButtonVariantProps, "hierarchy" | "size" | "destructive" | "generic"> & {
        icon: Icon
        iconWeight?: IconWeight
        loading?: boolean
        /** Keep it focusable while disabled (`aria-disabled` + `data-disabled`, the same look): for a control that turns
         *  disabled while it may have focus, as the DatePicker's month arrows at `min` / `max`. Button's own prop. */
        focusableWhenDisabled?: boolean
        circle?: boolean
        'aria-label': string
        /** Tooltip content. Defaults to `aria-label`; `false` disables the tooltip. */
        tooltip?: ReactNode | false
        /** Preferred side. Defaults to `bottom` for unlabelled controls. */
        tooltipSide?: TooltipSide
    }

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
    ({icon, circle = false, tooltip, tooltipSide = "bottom", ...props}, ref) => {
        const button = <Button ref={ref} iconOnly leadingIcon={icon} pill={circle} {...props} />
        if (tooltip === false) return button
        return (
            <Tooltip content={tooltip ?? props["aria-label"]} side={tooltipSide}>
                {button}
            </Tooltip>
        )
    }
)

IconButton.displayName = "IconButton"
