import {useLayoutEffect, useRef, useState} from 'react'
import {DrydockLogo} from '../../Components/Brand/DrydockLogo'

/** What the heading shows. Its full text, for search engines and screen readers, is "Drydock Design System": the
 *  logo above says Drydock, so the heading carries the name in hidden text and the logo stays silent (Tej, 2026-12-18,
 *  "Add Drydock for Search Only"). Only the shown words are measured, so the hidden word moves nothing. */
const VISIBLE_TITLE = 'Design System'

/**
 * The homepage's wordmark with "Design System" in the brand's script over its bottom third (Tej, 2026-11-03).
 *
 * Every brand's script leaves different empty room in its line box: Paris Script's capitals rise well over its cap
 * height and its g drops almost an em, Hamilton Script's letters sit small in the middle. No CSS edge (line box,
 * `text-box` cap / alphabetic / descent) lands the same in all of them, so this reads where the letters actually are
 * and sets the margins from that: the tallest letter reaches a third into the logo, and the lowest descender sits the
 * page's own gap above the next line (the margin cancels the box's empty room under the ink). Re-measured when the
 * fonts load, the size changes or the brand switches. Before it measures (or without JS) a plain third-of-the-logo
 * margin holds the place: 7.85 % of the width, a % margin being measured against the width, of a 900 × 212 wordmark.
 */
export function HeroTitle() {
    const wrapRef = useRef<HTMLDivElement>(null)
    const titleRef = useRef<HTMLHeadingElement>(null)
    const firstRef = useRef<HTMLSpanElement>(null)
    const lastRef = useRef<HTMLSpanElement>(null)
    const [margins, setMargins] = useState<{marginTop: number; marginBottom: number} | null>(null)

    useLayoutEffect(() => {
        const wrap = wrapRef.current, title = titleRef.current, first = firstRef.current, last = lastRef.current
        const logo = wrap?.querySelector('svg')
        if (!wrap || !title || !first || !last || !logo) return
        const measure = () => {
            const style = getComputedStyle(title)
            const ctx = document.createElement('canvas').getContext('2d')
            if (!ctx) return
            ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
            const ink = ctx.measureText(VISIBLE_TITLE)
            // The empty markers sit on the first and last lines' baselines (a zero-height inline-block's top is its baseline).
            const box = title.getBoundingClientRect()
            const inkTop = first.getBoundingClientRect().top - ink.actualBoundingBoxAscent
            const inkBottom = last.getBoundingClientRect().top + ink.actualBoundingBoxDescent
            const logoHeight = logo.getBoundingClientRect().height
            setMargins({marginTop: -(logoHeight / 3) - (inkTop - box.top), marginBottom: -(box.bottom - inkBottom)})
        }
        measure()
        const resize = new ResizeObserver(measure)
        resize.observe(title)
        resize.observe(logo)
        const brand = new MutationObserver(measure)
        brand.observe(document.documentElement, {attributes: true, attributeFilter: ['data-brand', 'data-density']})
        document.fonts.addEventListener('loadingdone', measure)
        document.fonts.ready.then(measure)
        return () => {
            resize.disconnect()
            brand.disconnect()
            document.fonts.removeEventListener('loadingdone', measure)
        }
    }, [])

    return (
        <div ref={wrapRef} className="flex flex-col items-center">
            <DrydockLogo title="" className="mx-auto w-[900px] max-w-full text-primary-contrast"/>
            <h1 ref={titleRef} className="accent-11xl -mt-[7.85%] text-center text-primary-action" style={margins ?? undefined}>
                <span className="sr-only">Drydock </span>
                <span ref={firstRef} aria-hidden className="inline-block h-0 w-0"/>
                {VISIBLE_TITLE}
                <span ref={lastRef} aria-hidden className="inline-block h-0 w-0"/>
            </h1>
        </div>
    )
}
