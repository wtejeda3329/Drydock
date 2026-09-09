import {useEffect, useRef} from 'react'
import {AccordionsLayer, REST_DEPTH, VIEW} from './AccordionsLayer'
import {ComponentsHero, cu} from './ComponentsHero'
import {useReducedMotion} from './useReducedMotion'

/**
 * Accordions hero — the Components template with the isometric accordion pill (Figma 3362:12059) on top, under
 * Figma's Paper-Shadow-lg. Motion (Tej, 2026-09-09): it grows and shrinks in height like the musical instrument —
 * the base stays put, the lid (top face, text, rim) rises and falls, and the dark side between them is the pill's
 * own outline stacked at the live depth, so nothing is scaled or warped; the round + button breathes with it. The
 * depth is pumped between MIN and MAX by an under-damped spring, so every push overshoots and settles with a bounce
 * (Tej: "bouncier"). Reduced motion: Figma's rest. Only runs while on screen.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const LAYER = {left: 29 - 24, top: 55 - 36}
const MIN = 40, MAX = 94 // the spring overshoots ~12 past MAX; 94 keeps the + button clear of the card at the top of a bounce
const PUMP_MS = 1400 // time between pushes
/** Spring: stiffness / damping — under-damped (ζ ≈ 0.4), so a push overshoots and bounces before it settles. */
const K = 150, C = 10

export function AccordionsHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const svg = useRef<SVGSVGElement>(null)
    useEffect(() => {
        const el = svg.current
        if (!el || still) return
        let raf = 0
        let d = REST_DEPTH, v = 0, target = MAX, last = 0, nextPush = 0
        const tick = (now: number) => {
            if (!last) { last = now; nextPush = now + PUMP_MS }
            const dt = Math.min(0.04, (now - last) / 1000)
            last = now
            if (now >= nextPush) { target = target === MAX ? MIN : MAX; nextPush = now + PUMP_MS }
            v += (-K * (d - target) - C * v) * dt
            d += v * dt
            el.style.setProperty('--d', d.toFixed(2))
            raf = requestAnimationFrame(tick)
        }
        const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e?.isIntersecting) { last = 0; raf = requestAnimationFrame(tick) } }, {threshold: 0.2})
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
