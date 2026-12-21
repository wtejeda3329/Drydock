import {Suspense} from 'react'
import {usePageTitle} from '../components/usePageTitle'
import {Navigate, useParams} from 'react-router-dom'
import {AnimatedEllipsis} from '../components/AnimatedEllipsis'
import {PageErrorBoundary} from '../components/PageErrorBoundary'
import {PageSection} from '../components/PageSection'
import {SitePage} from '../components/SitePage'
import {GuideSection} from '../components/UsageGuideLinks'
import {ANCHOR_PAGES, COMPONENT_PAGES, MOVED_PAGES, type HubPage as HubPageDef} from './hubs'
import {CONTENT} from '../content'
import {GRAPHICS} from '../graphics'

/** `kind` says what a hub page is in a search result's words (its title): Anchors is Drydock's own name for foundations. */
const HUBS = {
    anchors: {label: "Anchors", kind: "Design System Foundations", pages: ANCHOR_PAGES},
    components: {label: "Components", kind: "React Components", pages: COMPONENT_PAGES},
} as const

/**
 * `/anchors/:tab` and `/components/:tab` — the same template, a different tab
 * list. Structure only for now: each page has placeholder sections and a
 * placeholder feature graphic until the content pass goes page by page.
 */
export default function HubPage({hub}: {hub: keyof typeof HUBS}) {
    const {tab} = useParams()
    const {label, kind, pages} = HUBS[hub]
    const page: HubPageDef | undefined = pages.find((p) => p.value === tab)
    usePageTitle(page?.title, page && kind)
    const moved = tab ? MOVED_PAGES[hub][tab] : undefined
    if (page === undefined) return <Navigate to={`/${hub}/${moved ?? pages[0]!.value}`} replace />
    const Content = CONTENT[`${hub}/${page.value}`]
    const Graphic = GRAPHICS[`${hub}/${page.value}`]
    // The hero's boundary is keyed by page, so a hero still loading shows its placeholder instead of holding the whole
    // change of page (a router transition waits on a boundary it already shows); the sections are fetched ahead. A hero
    // or a page's sections that fail to load leave the tabs in place, with the site's error banner (PageErrorBoundary).
    const placeholder = <div className="min-h-[420px] w-full rounded-lg bg-surface-primary-elevation-2" aria-hidden />
    return (
        <SitePage
            base={hub}
            tabs={pages}
            current={page.value}
            tabsLabel={label}
            hero={{...page.hero, title: page.ellipsis ? <>{page.title}<AnimatedEllipsis /></> : page.title, description: page.description, graphic: Graphic ? <PageErrorBoundary key={page.value} fallback={placeholder}><Suspense fallback={placeholder}><Graphic /></Suspense></PageErrorBoundary> : undefined}}
        >
            {Content ? <PageErrorBoundary resetKey={page.value}><Suspense fallback={null}><Content /></Suspense></PageErrorBoundary> : (
            <>
            <PageSection title={`${page.title} overview`}>
                <p>
                    Placeholder copy. This column mirrors the Figma reading column: 968 wide, inset from the content edge, with the
                    section heading above the prose.
                </p>
                <p>
                    Each hub page will get its real content in the page-by-page pass, pulling the live components and tokens from
                    Storybook — the source of truth — rather than describing them.
                </p>
            </PageSection>
            <PageSection title="Second Section">
                <p>Sections repeat `density-22xl` apart; lists, tables and live component demos all live in this column.</p>
            </PageSection>
            </>
            )}
            {/* Each component page ends with its components' usage guides (the Anchors pages have none). */}
            {hub === 'components' && <GuideSection page={page.value} />}
        </SitePage>
    )
}
