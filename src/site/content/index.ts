import {lazy, type ComponentType} from 'react'

/** `${hub}/${tab}` → the page's sections. Pages missing here render the structural placeholder. */
export const CONTENT: Record<string, ComponentType> = {
    'anchors/tokens': lazy(() => import('./anchors/Tokens')),
    'anchors/colors': lazy(() => import('./anchors/Colors')),
    'anchors/typography': lazy(() => import('./anchors/Typography')),
    'anchors/spacing': lazy(() => import('./anchors/Spacing')),
    'anchors/elevation': lazy(() => import('./anchors/Elevation')),
    'anchors/icons': lazy(() => import('./anchors/Icons')),
    'components/buttons': lazy(() => import('./components/Buttons')),
    'components/navigation': lazy(() => import('./components/Navigation')),
    'components/tabs-toolbars': lazy(() => import('./components/Tabs')),
    'components/cards': lazy(() => import('./components/Cards')),
    'components/text-fields': lazy(() => import('./components/TextFields')),
    'components/modals': lazy(() => import('./components/Modals')),
    'components/accordions': lazy(() => import('./components/Accordions')),
    'components/menus': lazy(() => import('./components/Menus')),
    'components/chips': lazy(() => import('./components/Chips')),
    'components/notifications': lazy(() => import('./components/Notifications')),
    'components/loading': lazy(() => import('./components/Loading')),
    'components/tooltips': lazy(() => import('./components/Tooltips')),
}
