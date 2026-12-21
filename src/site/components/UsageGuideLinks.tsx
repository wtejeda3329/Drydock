import {ArrowRightIcon} from '@phosphor-icons/react'
import USAGE_GUIDES from 'virtual:usage-guides'
import {cardStyles} from '../../Components/UI/Card/Card'
import {cn} from '../../lib/cn'
import {PageSection} from './PageSection'

/**
 * The section that closes a component page: a card per component it shows, each a link to that component's usage
 * guide (/docs/<component>). Which page shows which component is GUIDE_HUB's (scripts/guide-pages.mjs), in its order,
 * through vite.config.ts (usageGuides); a page with none (the Anchors pages) gets no section.
 */
export function GuideSection({page}: {page: string}) {
    const guides = USAGE_GUIDES[page] ?? []
    if (!guides.length) return null
    return (
        <PageSection title="Usage Guides">
            <p>Each guide covers when to use the component, when not to, its Do and Don't table, its states, and its accessibility.</p>
            <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
                {/* The interactive Card's look on a plain link: Card's own `render` goes through Base UI's Button, which
                    wants a <button> (a link there either warns or turns into role="button"). */}
                {guides.map((guide) => (
                    <a key={guide.slug} href={`/docs/${guide.slug}`} className={cn(cardStyles({interactive: true}), 'flex-row items-center justify-between gap-md py-density-lg no-underline')}>
                        <span className="header-2xl-semibold text-text-primary">{guide.title}</span>
                        <ArrowRightIcon aria-hidden size={24} className="shrink-0 text-primary-ink" />
                    </a>
                ))}
            </div>
        </PageSection>
    )
}
