import {useSectionViewed} from '../components/PageSection'
import {useLayoutEffect, useRef, useState, type ReactNode} from 'react'
import {cn} from '../../lib/cn'

/**
 * A sideways scroller for demos wider than their well. A scroll container clips on BOTH axes, which cut the mist
 * shadows (up to ~46px right / below) into hard edges (Tej, 2026-09-09) — so it carries 48px of clearance on every
 * side and pulls the layout back with matching negative margins. `main` is `overflow-x-clip` so the extra box never
 * widens the page.
 */
const SCROLLER = 'overflow-x-auto scrollbar-none p-[48px] -m-[48px]'

/** A surface for live examples inside the reading column (Figma: elevation-2 cards holding component demos). */
export function DemoCard({title, caption, children, className, contentClassName, elevation = 2, scroll = false}: {
    title?: ReactNode
    caption?: ReactNode
    children: ReactNode
    className?: string
    contentClassName?: string
    /** 2–5: the surface-primary elevation. */
    elevation?: 2 | 3 | 4 | 5
    /** Wide demos (tab bars, filter rows, a TopNav) scroll sideways inside the card instead of breaking the page. */
    scroll?: boolean
}) {
    const surface = {2: 'bg-surface-primary-elevation-2', 3: 'bg-surface-primary-elevation-3', 4: 'bg-surface-primary-elevation-4', 5: 'bg-surface-primary-elevation-5'}[elevation]
    return (
        <div className={cn('flex w-full flex-col gap-density-md rounded-lg px-xl py-density-xl', surface, className)}>
            {(title != null || caption != null) && (
                <div className="flex flex-col gap-density-3xs">
                    {title != null && <h3 className="header-xl-semibold text-text-primary">{title}</h3>}
                    {caption != null && <p className="body-md text-text-secondary">{caption}</p>}
                </div>
            )}
            <div className={cn('flex flex-wrap items-center gap-md', scroll && SCROLLER, contentClassName)}>{children}</div>
        </div>
    )
}

/** Label under / beside a single example. */
export function Example({label, children, className}: {label: ReactNode; children: ReactNode; className?: string}) {
    return (
        <div className={cn('flex flex-col items-start gap-density-xs', className)}>
            {children}
            <span className="body-sm text-text-tertiary">{label}</span>
        </div>
    )
}

/** Numbered principles (Figma: the 4-layer model, the card fundamentals). */
export function Principles({items, ordered = true}: {items: {title: ReactNode; body: ReactNode}[]; ordered?: boolean}) {
    const Tag = ordered ? 'ol' : 'ul'
    return (
        <Tag className={cn('flex flex-col gap-density-lg pl-2xl', ordered ? 'list-decimal' : 'list-disc')}>
            {items.map((item, i) => (
                <li key={i} className="body-xl text-text-secondary">
                    <strong className="text-text-primary">{item.title}</strong> {item.body}
                </li>
            ))}
        </Tag>
    )
}

/** A short emphasized aside (Figma: the "TLDR" block). */
export function Callout({title, children}: {title?: ReactNode; children: ReactNode}) {
    return (
        <div className="flex flex-col gap-density-xs rounded-lg border border-stroke-subtle bg-surface-transparent-primary-action-10 px-xl py-density-lg">
            {title != null && <h3 className="header-2xl-semibold text-text-primary">{title}</h3>}
            <div className="body-lg text-text-secondary">{children}</div>
        </div>
    )
}

/** Reads a `--dd-*` custom property as resolved for the current brand / theme / density (re-reads when they change). */
export function useTokenValue(cssVar: string) {
    const ref = useRef<HTMLElement>(null)
    const [value, setValue] = useState('')
    useLayoutEffect(() => {
        const el = ref.current
        if (!el) return
        const read = () => setValue(getComputedStyle(el).getPropertyValue(cssVar).trim())
        read()
        const obs = new MutationObserver(read)
        obs.observe(document.documentElement, {attributes: true, subtree: true, attributeFilter: ['data-brand', 'data-theme', 'data-density']})
        return () => obs.disconnect()
    }, [cssVar])
    return {ref, value}
}

/** Inline token name. */
export function Token({children}: {children: ReactNode}) {
    return <code className="rounded-xs bg-surface-transparent-primary-action-10 px-2xs body-md text-text-primary">{children}</code>
}

/**
 * Figma "Frame 56541" — the section card every Components page is built from:
 * corner-lg, 80/40 padding, display title with its intro 16 below, then the
 * demos 32 (or 40) below. Cards step down a page through elevations 2 → 5.
 */
export function SectionCard({title, intro, elevation, gap = '3xl', className, children}: {
    title: string
    intro?: ReactNode
    elevation: 2 | 3 | 4 | 5
    gap?: '3xl' | '5xl'
    className?: string
    children: ReactNode
}) {
    const surface = {2: 'bg-surface-primary-elevation-2', 3: 'bg-surface-primary-elevation-3', 4: 'bg-surface-primary-elevation-4', 5: 'bg-surface-primary-elevation-5'}[elevation]
    return (
        <div className={cn('flex w-full flex-col rounded-lg px-xl py-density-5xl md:px-15xl', gap === '3xl' ? 'gap-density-3xl' : 'gap-density-5xl', surface, className)}>
            <div className="flex flex-col gap-density-md text-text-secondary">
                <h3 ref={useSectionViewed(title)} className="display-7xl-semibold">{title}</h3>
                {intro}
            </div>
            {children}
        </div>
    )
}

/** Figma: the elevation-3 corner-md well inside a section card that holds labeled demos, 40 apart, centered. */
export function Well({children, className}: {children: ReactNode; className?: string}) {
    return <div className={cn('flex w-full flex-col items-center gap-density-5xl rounded-md bg-surface-primary-elevation-3 px-xl py-density-5xl md:px-5xl', className)}>{children}</div>
}

/** A demo with its Body xl/Medium label above it (Figma: "Text Label Tab Bar", "Small (no padding)", "Image Card"…). */
export function Labelled({label, align = 'center', children, className}: {label: ReactNode; align?: 'center' | 'start'; children: ReactNode; className?: string}) {
    return (
        <div className={cn('flex w-full flex-col gap-density-xl', align === 'center' ? 'items-center' : 'items-start', className)}>
            <p className={cn('body-md-medium text-text-secondary', align === 'center' && 'text-center')}>{label}</p>
            {/* safe centring: centered when the demo fits, start-aligned (and scrollable) when it is wider than the well */}
            {/* `self-stretch`, never `w-full`: an explicit width cancels SCROLLER's negative margins, so the scroll
                window came out 96px narrower than the well and — under `items-start` — sat 48px off the card's left
                edge. Stretching sizes the box to the well plus its 48px clearance, which is what `DemoCard`'s scroller
                already gets for free from the default `align-items: stretch`. */}
            <div className={cn('flex self-stretch', SCROLLER, align === 'center' && 'justify-center-safe')}>{children}</div>
        </div>
    )
}
