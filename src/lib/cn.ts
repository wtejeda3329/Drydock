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
 *
 * And Drydock's own utilities (2026-12-11): a text style (`body-md`, `header-2xl-semibold`: family, size, weight and
 * line height in one) and a shadow (`mist-shadow-lg`, `paper-shadow-sm`, …). Untaught, `<CardBody className="body-md">`
 * kept the card's `body-sm` too and the stylesheet's order picked `body-sm`; a later text style now replaces the
 * earlier one and any font size, weight, line height or family before it, and a later shadow (or `shadow-none`)
 * replaces the earlier one.
 */
const STEP = String.raw`(none|\d*xs|sm|md|lg|xl|\d+xl)`
const spacing = new RegExp(`^(density-)?${STEP}$`)
const corner = new RegExp(`^(button-)?(sharp|pill|${STEP.slice(1, -1)})$`)
const typeStep = /^(\d*xs|sm|md|lg|xl|\d+xl)(-(light|medium|semibold|bold|extrabold))?$/
const isTypeStep = (value: string) => typeStep.test(value)
const shadowStep = /^(xs|sm|md|lg|xl|2xl|tabbar|glow|(sm|lg)-(always-black|action))$/
const isShadowStep = (value: string) => shadowStep.test(value)

const theme = {
    spacing: [(value: string) => spacing.test(value)],
    radius: [(value: string) => corner.test(value)],
    leading: ['extra-tight', 'extra-loose', 'density'],
}

const twMerge = extendTailwindMerge<'dd-text' | 'dd-shadow'>({
    extend: {
        theme,
        classGroups: {
            'dd-text': [{display: [isTypeStep], header: [isTypeStep], body: [isTypeStep], accent: [isTypeStep], label: [isTypeStep]}],
            'dd-shadow': [{'primary-shadow': [isShadowStep], 'paper-shadow': [isShadowStep], 'mist-shadow': [isShadowStep], 'neu-shadow': [isShadowStep]}],
        },
        conflictingClassGroups: {
            'dd-text': ['font-size', 'font-weight', 'leading', 'font-family'],
            'dd-shadow': ['shadow'],
            shadow: ['dd-shadow'],
        },
    },
})

export const cn = (...classes: ClassValue[]) => twMerge(clsx(classes))
