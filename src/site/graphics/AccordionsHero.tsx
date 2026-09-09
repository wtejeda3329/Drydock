import {useEffect, useRef} from 'react'
import {AccordionsLayer, REST_DEPTH, VIEW} from './AccordionsLayer'
import {ComponentsHero, cu} from './ComponentsHero'
import {useReducedMotion} from './useReducedMotion'

/**
 * Accordions hero — the Components template with the isometric accordion pill (Figma 3362:12059) on top, under
 * Figma's Paper-Shadow-lg. Motion (Tej, 2026-09-09): it grows and shrinks in height like the musical instrument —
 * the base stays put, the lid (top face, text, rim) rises and falls, and the dark side between them is the pill's
 * own outline stacked at the live depth, so nothing is scaled or warped. Depth breathes between ${MIN} and ${MAX}
 * card units around Figma's rest depth on a slow ease. Reduced motion: Figma's rest. Only runs while on screen.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const LAYER = {left: 29 - 24, top: 55 - 36}
const MIN = 40, MAX = 112
const PERIOD_MS = 3400

export function AccordionsHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const svg = useRef<SVGSVGElement>(null)
    useEffect(() => {
        const el = svg.current
        if (!el || still) return
        let raf = 0
        // start at Figma's depth and breathe from there: phase so that d(0) = REST_DEPTH on the way up
        const mid = (MIN + MAX) / 2, amp = (MAX - MIN) / 2
        const phase0 = Math.asin((REST_DEPTH - mid) / amp)
        let t0 = 0
        const tick = (now: number) => {
            if (!t0) t0 = now
            const d = mid + amp * Math.sin(phase0 + ((now - t0) / PERIOD_MS) * Math.PI * 2)
            el.style.setProperty('--d', d.toFixed(2))
            raf = requestAnimationFrame(tick)
        }
        const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e?.isIntersecting) { t0 = 0; raf = requestAnimationFrame(tick) } }, {threshold: 0.2})
        io.observe(el)
        return () => { io.disconnect(); cancelAnimationFrame(raf) }
    }, [still])
    return (
        <ComponentsHero className={className}>
            <AccordionsLayer
                ref={svg}
                className="group/accordion absolute overflow-visible"
                style={{left: cu(LAYER.left), top: cu(LAYER.top), width: cu(VIEW.w), height: cu(VIEW.h), filter: SHADOW, ['--d' as string]: REST_DEPTH}}
            />
            <style>{`
                .group\\/accordion [data-part="lid"] { transform: translateY(calc((${REST_DEPTH} - var(--d)) * 1px)); }
            `}</style>
        </ComponentsHero>
    )
}
