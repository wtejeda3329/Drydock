import {type ClassValue, clsx} from 'clsx'
import {extendTailwindMerge} from 'tailwind-merge'

/**
 * tailwind-merge, taught Drydock's theme names (2026-11-01). Out of the box it only knows Tailwind's numeric spacing
 * (`px-4`), so it couldn't see that a component's `px-xl` and an app's `px-0` are the same property: it kept both and
 * the stylesheet's order picked the winner, so a `className` override could silently lose (Dock's account chip stayed
 * 50 wide with `px-0`). Now the later class wins, as everywhere else in Tailwind.
 *
 * The names follow the token scales in generated/tailwind.theme.css, as patterns so new steps are covered:
 * spacing `none`, `4xs`…`xs`, `sm`, `md`, `lg`, `xl`, `2xl`…`23xl`, each also as `density-*`; corners the same
 * sizes plus `sharp` and `pill`, each also as `button-*`; line heights `extra-tight`, `extra-loose` and `density`.
 */
const STEP = String.raw`(none|\d*xs|sm|md|lg|xl|\d+xl)`
const spacing = new RegExp(`^(density-)?${STEP}$`)
const corner = new RegExp(`^(button-)?(sharp|pill|${STEP.slice(1, -1)})$`)

const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            spacing: [(value: string) => spacing.test(value)],
            radius: [(value: string) => corner.test(value)],
            leading: ['extra-tight', 'extra-loose', 'density'],
        },
    },
})

export const cn = (...classes: ClassValue[]) => twMerge(clsx(classes))
