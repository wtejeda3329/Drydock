import {type ComponentProps, forwardRef} from 'react'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {Button, type ButtonVariantProps} from '../Button/Button'

/**
 * IconButton — the Figma `IconButton` component set
 * (Hierarchy × State × Size × Destructive × Generic × Circle).
 *
 * A square Button with a single icon and no label: 64 / 48 / 44 / 38 px for
 * lg / md / sm / xs. `circle` is Figma's Circle variant (fully round, never
 * contracts on hover). `aria-label` is required — there is no visible text.
 */
export type IconButtonProps = Omit<ComponentProps<"button">, "children" | "aria-label"> &
    Pick<ButtonVariantProps, "hierarchy" | "size" | "destructive" | "generic"> & {
        icon: Icon
        iconWeight?: IconWeight
        loading?: boolean
        circle?: boolean
        'aria-label': string
    }

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
    ({icon, circle = false, ...props}, ref) => (
        <Button ref={ref} iconOnly leadingIcon={icon} pill={circle} {...props} />
    )
)

IconButton.displayName = "IconButton"
