import type {ComponentType} from 'react'
import {AccordionsHero} from './AccordionsHero'
import {ButtonsHero} from './ButtonsHero'
import {CardsHero} from './CardsHero'
import {ChipsHero} from './ChipsHero'
import {ColorsHero} from './ColorsHero'
import {ComponentsHero} from './ComponentsHero'
import {ElevationHero} from './ElevationHero'
import {IconsHero} from './IconsHero'
import {LoadingHero} from './LoadingHero'
import {MenusHero} from './MenusHero'
import {ModalsHero} from './ModalsHero'
import {NavigationHero} from './NavigationHero'
import {SnackbarsHero} from './SnackbarsHero'
import {SpacingHero} from './SpacingHero'
import {TabsHero} from './TabsHero'
import {TextFieldsHero} from './TextFieldsHero'
import {TokensHero} from './TokensHero'
import {TooltipsHero} from './TooltipsHero'
import {TypographyHero} from './TypographyHero'

/** Every Components page shares the template base (card + offset drydock + grain); each page's own layer lands on top of it. */
const COMPONENT_PAGES = ['buttons', 'navigation', 'tabs-toolbars', 'cards', 'text-fields', 'modals', 'accordions', 'menus', 'chips', 'notifications', 'loading', 'tooltips']

/** Hero graphics by `${hub}/${page}`; pages without one keep the placeholder. Plan: docs/site-graphics-plan.md. */
export const GRAPHICS: Record<string, ComponentType<{className?: string}>> = {
    'anchors/icons': IconsHero,
    'anchors/tokens': TokensHero,
    'anchors/elevation': ElevationHero,
    'anchors/spacing': SpacingHero,
    'anchors/colors': ColorsHero,
    'anchors/typography': TypographyHero,
    ...Object.fromEntries(COMPONENT_PAGES.map(page => [`components/${page}`, ComponentsHero])),
    'components/buttons': ButtonsHero,
    'components/tabs-toolbars': TabsHero,
    'components/text-fields': TextFieldsHero,
    'components/loading': LoadingHero,
    'components/menus': MenusHero,
    'components/chips': ChipsHero,
    'components/notifications': SnackbarsHero,
    'components/cards': CardsHero,
    'components/modals': ModalsHero,
    'components/accordions': AccordionsHero,
    'components/tooltips': TooltipsHero,
    'components/navigation': NavigationHero,
}
