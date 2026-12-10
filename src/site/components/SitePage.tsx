import type {ReactNode} from 'react'
import {PageHero, type PageHeroProps} from './PageHero'
import {PageTabs, type PageTabDef} from './PageTabs'
import {WaveDivider} from './PageSection'

/**
 * The hub page template (Figma DD Site — Anchors and Components share it):
 *
 *   tab row (Large Pill Tab Bar) → hero (single or split) → wave divider →
 *   reading column sections → feature graphic
 *
 * Vertical rhythm from the Figma frames: hero 36 under the tab row, then
 * 144 to the divider and 144 to the content (`density-22xl`), the sections
 * `density-7xl` apart. The page owns the outer gutters the same way the
 * homepage does.
 */
export function SitePage({base, tabs, current, tabsLabel, hero, children}: {
    base: string
    tabs: PageTabDef[]
    current: string
    tabsLabel: string
    hero: PageHeroProps
    /** `PageSection`s and `GraphicBlock`s, in order. */
    children: ReactNode
}) {
    return (
        <div className="flex flex-col px-md pb-density-23xl md:pr-4xl md:pl-md">
            <PageTabs base={base} tabs={tabs} current={current} label={tabsLabel} />
            <PageHero {...hero} className="mt-density-xl" />
            <WaveDivider className="my-density-22xl" />
            <div className="flex flex-col gap-density-22xl">{children}</div>
        </div>
    )
}
