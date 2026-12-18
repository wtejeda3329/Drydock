/**
 * Drydock — the library entry: every UI component, the brand pieces and the helpers. Built by `npm run build:package`
 * (vite.lib.config.ts + tsconfig.lib.json) into the installable package; see docs/DRYDOCK-INSTALL.md.
 */
export * from './Components/Brand/CJLights/CJLights'
export * from './Components/Brand/CJLights/CJLightsInline'
export * from './Components/Brand/CJLights/CJLightsInteractive'
export * from './Components/Brand/CJLights/CJLightsStatic'
export * from './Components/Brand/CJLights/CJLightsWave'
export * from './Components/Brand/DrydockLogo'
export * from './Components/Brand/IsoColumnSvg'
export * from './Components/Brand/IsoNav/IsoNav'
export * from './Components/Brand/IsoNav/IsoNavPaths'
export * from './Components/Brand/logoPaths'
export * from './Components/UI/Accordion/Accordion'
export * from './Components/UI/Accordion/AccordionConnector'
export * from './Components/UI/Button/Button'
export * from './Components/UI/Card/Card'
export * from './Components/UI/Charts/DailyLine'
export * from './Components/UI/Charts/StatTile'
export * from './Components/UI/Chip/Chip'
export * from './Components/UI/Drawer/Drawer'
export * from './Components/UI/FilterRow/FilterRow'
export * from './Components/UI/IconButton/IconButton'
export * from './Components/UI/Loader/LightLoader'
export * from './Components/UI/Loader/Loader'
export * from './Components/UI/Skeleton/Skeleton'
export * from './Components/UI/Modal/Modal'
export * from './Components/UI/Navigation/BottomNav'
export * from './Components/UI/Navigation/NavSideDrawer'
export * from './Components/UI/Navigation/SectionNav'
export * from './Components/UI/Navigation/SideNav'
export * from './Components/UI/Navigation/TopNav'
export * from './Components/UI/Notifications/AlertBanner'
export * from './Components/UI/Notifications/AlertDialogue'
export * from './Components/UI/Notifications/Notification'
export * from './Components/UI/Notifications/Snackbar'
export * from './Components/UI/Scrim/Scrim'
export * from './Components/UI/ScrollFade/ScrollFade'
export * from './Components/UI/SearchBar/SearchBar'
export * from './Components/UI/Selections/Dropdown'
export * from './Components/UI/Selections/Checkbox'
export * from './Components/UI/Selections/Menu'
export * from './Components/UI/Selections/MenuItem'
export * from './Components/UI/Selections/Toggle'
export * from './Components/UI/Tabs/ClassicTab'
export * from './Components/UI/Tabs/ClassicTabBar'
export * from './Components/UI/Tabs/SegmentedControl'
export * from './Components/UI/Tabs/Tabs'
export * from './Components/UI/Tabs/PillTab'
export * from './Components/UI/Tabs/PillTabBar'
export * from './Components/UI/Toolbar/Toolbar'
export * from './Components/UI/TextField/TextField'
export * from './Components/UI/TextField/VerificationCode'
export * from './Components/UI/TextField/RequiredMark'
export * from './Components/UI/DatePicker/DatePicker'
export * from './Components/UI/TextLink/TextLink'
export * from './Components/UI/Stepper/Stepper'
export * from './Components/UI/Stepper/StepperPill'
export * from './Components/UI/Modal/Sheet'
export * from './lib/useMediaQuery'
export * from './lib/useScrollFade'
export * from './lib/useKeyboardScroll'
export * from './Components/UI/Tooltip/Tooltip'
export * from './Components/UI/Slider/Slider'
export * from './Components/UI/Popover/Popover'
export * from './Components/UI/Avatar/Avatar'
export * from './Components/UI/Badge/Badge'
export * from './Components/UI/Progress/ProgressBar'
export * from './Components/UI/Navigation/Breadcrumbs'
export * from './Components/UI/Navigation/Pagination'
export * from './Components/UI/EmptyState/EmptyState'
export * from './lib/cn'
export * from './lib/renderAs'
export * from './lib/tokenScope'

// ── Deprecated names ────────────────────────────────────────────────────────────────────────────────────────────────
// ToolTab / ToolTabBar became PillTab / PillTabBar on 2026-12-09: Tej picked "Pill Tab Bar" because `Toolbar` (tools:
// actions, toggles, menus) and `ToolTabBar` (tabs: one view or context at a time) were too easy to confuse. The old
// names keep apps compiling for one release; they go in the next minor.
import {PillTab, pillTabIconSize, pillTabStyles, pillTabTileIconSize, pillTabTrailingIconSize, type PillTabProps, type PillTabVariantProps} from './Components/UI/Tabs/PillTab'
import {PillTabBar, type PillTabBarProps} from './Components/UI/Tabs/PillTabBar'
import type {PillTabBarSize, PillTabSize} from './Components/UI/Tabs/Tabs'

/** @deprecated Renamed to PillTab (2026-12-09); this alias goes in the next minor. */
export const ToolTab = PillTab
/** @deprecated Renamed to PillTabBar (2026-12-09); this alias goes in the next minor. */
export const ToolTabBar = PillTabBar
/** @deprecated Renamed to pillTabStyles (2026-12-09); this alias goes in the next minor. */
export const toolTabStyles = pillTabStyles
/** @deprecated Renamed to pillTabIconSize (2026-12-09); this alias goes in the next minor. */
export const toolTabIconSize = pillTabIconSize
/** @deprecated Renamed to pillTabTrailingIconSize (2026-12-09); this alias goes in the next minor. */
export const toolTabTrailingIconSize = pillTabTrailingIconSize
/** @deprecated Renamed to pillTabTileIconSize (2026-12-09); this alias goes in the next minor. */
export const toolTileIconSize = pillTabTileIconSize
/** @deprecated Renamed to PillTabProps (2026-12-09); this alias goes in the next minor. */
export type ToolTabProps = PillTabProps
/** @deprecated Renamed to PillTabVariantProps (2026-12-09); this alias goes in the next minor. */
export type ToolTabVariantProps = PillTabVariantProps
/** @deprecated Renamed to PillTabBarProps (2026-12-09); this alias goes in the next minor. */
export type ToolTabBarProps = PillTabBarProps
/** @deprecated Renamed to PillTabSize (2026-12-09); this alias goes in the next minor. */
export type ToolTabSize = PillTabSize
/** @deprecated Renamed to PillTabBarSize (2026-12-09); this alias goes in the next minor. */
export type ToolTabBarSize = PillTabBarSize
