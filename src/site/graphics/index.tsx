import type {ComponentType} from 'react'
import {ColorsHero} from './ColorsHero'
import {ElevationHero} from './ElevationHero'
import {IconsHero} from './IconsHero'
import {SpacingHero} from './SpacingHero'
import {TokensHero} from './TokensHero'
import {TypographyHero} from './TypographyHero'

/** Hero graphics by `${hub}/${page}`; pages without one keep the placeholder. Plan: docs/site-graphics-plan.md. */
export const GRAPHICS: Record<string, ComponentType<{className?: string}>> = {
    'anchors/icons': IconsHero,
    'anchors/tokens': TokensHero,
    'anchors/elevation': ElevationHero,
    'anchors/spacing': SpacingHero,
    'anchors/colors': ColorsHero,
    'anchors/typography': TypographyHero,
}
