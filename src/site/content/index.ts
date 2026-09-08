import type {ComponentType} from 'react'
import ColorsContent from './anchors/Colors'
import ElevationContent from './anchors/Elevation'
import IconsContent from './anchors/Icons'
import SpacingContent from './anchors/Spacing'
import TokensContent from './anchors/Tokens'
import TypographyContent from './anchors/Typography'
import ButtonsContent from './components/Buttons'
import CardsContent from './components/Cards'
import ModalsContent from './components/Modals'
import NavigationContent from './components/Navigation'
import TabsContent from './components/Tabs'
import TextFieldsContent from './components/TextFields'
import AccordionsContent from './components/Accordions'
import ChipsContent from './components/Chips'
import LoadingContent from './components/Loading'
import MenusContent from './components/Menus'
import NotificationsContent from './components/Notifications'
import TooltipsContent from './components/Tooltips'

/** `${hub}/${tab}` → the page's sections. Pages missing here render the structural placeholder. */
export const CONTENT: Record<string, ComponentType> = {
    'anchors/tokens': TokensContent,
    'anchors/colors': ColorsContent,
    'anchors/typography': TypographyContent,
    'anchors/spacing': SpacingContent,
    'anchors/elevation': ElevationContent,
    'anchors/icons': IconsContent,
    'components/buttons': ButtonsContent,
    'components/navigation': NavigationContent,
    'components/tabs-toolbars': TabsContent,
    'components/cards': CardsContent,
    'components/text-fields': TextFieldsContent,
    'components/modals': ModalsContent,
    'components/accordions': AccordionsContent,
    'components/menus': MenusContent,
    'components/chips': ChipsContent,
    'components/notifications': NotificationsContent,
    'components/loading': LoadingContent,
    'components/tooltips': TooltipsContent,
}
