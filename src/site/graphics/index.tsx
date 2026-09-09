import type {ComponentType} from 'react'
import {ColorsHero} from './ColorsHero'
import {IconsHero} from './IconsHero'
import {TokensHero} from './TokensHero'
import {TypographyHero} from './TypographyHero'

/** Hero graphics by `${hub}/${page}`; pages without one keep the placeholder. Plan: docs/site-graphics-plan.md. */
export const GRAPHICS: Record<string, ComponentType<{className?: string}>> = {
    'anchors/icons': IconsHero,
    'anchors/tokens': TokensHero,
    'anchors/colors': ColorsHero,
    'anchors/typography': TypographyHero,
}
