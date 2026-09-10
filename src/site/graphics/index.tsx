import {lazy, type ComponentType} from 'react'
import {ComponentsHero} from './ComponentsHero'

/** Every Components page shares the template base (card + offset drydock + grain); each page's own layer lands on top of it. */
const COMPONENT_PAGES = ['buttons', 'navigation', 'tabs-toolbars', 'cards', 'text-fields', 'modals', 'accordions', 'menus', 'chips', 'notifications', 'loading', 'tooltips']

/** Hero graphics by `${hub}/${page}`; pages without one keep the placeholder. Plan: docs/site-graphics-plan.md. */
export const GRAPHICS: Record<string, ComponentType<{className?: string}>> = {
    'anchors/icons': lazy(() => import('./IconsHero').then((m) => ({default: m.IconsHero}))),
    'anchors/tokens': lazy(() => import('./TokensHero').then((m) => ({default: m.TokensHero}))),
    'anchors/elevation': lazy(() => import('./ElevationHero').then((m) => ({default: m.ElevationHero}))),
    'anchors/spacing': lazy(() => import('./SpacingHero').then((m) => ({default: m.SpacingHero}))),
    'anchors/colors': lazy(() => import('./ColorsHero').then((m) => ({default: m.ColorsHero}))),
    'anchors/typography': lazy(() => import('./TypographyHero').then((m) => ({default: m.TypographyHero}))),
    ...Object.fromEntries(COMPONENT_PAGES.map(page => [`components/${page}`, ComponentsHero])),
    'components/buttons': lazy(() => import('./ButtonsHero').then((m) => ({default: m.ButtonsHero}))),
    'components/tabs-toolbars': lazy(() => import('./TabsHero').then((m) => ({default: m.TabsHero}))),
    'components/text-fields': lazy(() => import('./TextFieldsHero').then((m) => ({default: m.TextFieldsHero}))),
    'components/loading': lazy(() => import('./LoadingHero').then((m) => ({default: m.LoadingHero}))),
    'components/menus': lazy(() => import('./MenusHero').then((m) => ({default: m.MenusHero}))),
    'components/chips': lazy(() => import('./ChipsHero').then((m) => ({default: m.ChipsHero}))),
    'components/notifications': lazy(() => import('./SnackbarsHero').then((m) => ({default: m.SnackbarsHero}))),
    'components/cards': lazy(() => import('./CardsHero').then((m) => ({default: m.CardsHero}))),
    'components/modals': lazy(() => import('./ModalsHero').then((m) => ({default: m.ModalsHero}))),
    'components/accordions': lazy(() => import('./AccordionsHero').then((m) => ({default: m.AccordionsHero}))),
    'components/tooltips': lazy(() => import('./TooltipsHero').then((m) => ({default: m.TooltipsHero}))),
    'components/navigation': lazy(() => import('./NavigationHero').then((m) => ({default: m.NavigationHero}))),
}
