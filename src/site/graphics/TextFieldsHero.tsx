import {useEffect, useRef} from 'react'
import {cn} from '../../lib/cn'
import {ComponentsHero, cu} from './ComponentsHero'
import {CARET_ANCHORS, TextFieldsLayer, VALUE} from './TextFieldsLayer'
import {useReducedMotion} from './useReducedMotion'

/**
 * Text Fields hero — the Components template with the isometric "Full Name *" field (Figma 3357:10724) on top,
 * under Figma's Paper-Shadow-lg. Motion, per Tej's comment ("typing the letters animation"): the value
 * "Captain Ahab" types itself letter by letter (each letter is its own face + extrusion), pauses at the space,
 * holds with a blinking caret, deletes, holds empty, and goes again. The caret is an isometric bar (a parallelogram
 * along the letters' up direction with a small extrusion) that sits after the last typed letter. Reduced motion:
 * the full value, no caret. Only runs while on screen.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const LAYER = {left: 54 - 24, top: 92 - 36, w: 559, h: 376} // card units; the export carries a 24/36 shadow bleed
const N = VALUE.length
const SPACE_AFTER = 'Captain'.length // the space in "Captain Ahab" isn't a glyph — it's a pause
const TYPE_MS = [130, 95, 150, 110, 120, 100, 140, 115, 105, 135, 120] // per letter, a human-ish rhythm
const SPACE_MS = 260
const HOLD_FULL_MS = 1800
const DELETE_MS = 55
const HOLD_EMPTY_MS = 900
// the caret: 30 units tall along the letters' up direction (-0.866, -0.5), 2.5 thick along the baseline, 5 deep
const CARET = '0,0 2.2,-1.25 -23.8,-16.25 -26,-15'

export function TextFieldsHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const svg = useRef<SVGSVGElement>(null)
    const caret = useRef<SVGGElement>(null)
    useEffect(() => {
        const el = svg.current, cr = caret.current
        if (!el || !cr) return
        const letters = [...el.querySelectorAll<SVGElement>('[data-letter]')]
        const show = (count: number) => {
            for (const l of letters) l.style.visibility = Number(l.dataset.letter) < count ? 'visible' : 'hidden'
            const [x, y] = CARET_ANCHORS[count]!
            cr.setAttribute('transform', `translate(${x} ${y})`)
        }
        if (still) { show(N); cr.style.display = 'none'; return }

        let timer = 0
        let count = 0
        let phase: 'type' | 'hold' | 'delete' | 'empty' = 'empty'
        const blink = (on: boolean) => { if (on) cr.setAttribute('data-blink', ''); else cr.removeAttribute('data-blink') }
        const step = () => {
            if (phase === 'empty' || (phase === 'type' && count < N)) {
                phase = 'type'
                count += 1
                show(count); blink(false)
                if (count === N) { phase = 'hold'; blink(true); timer = window.setTimeout(step, HOLD_FULL_MS) }
                else timer = window.setTimeout(step, TYPE_MS[count]! + (count === SPACE_AFTER ? SPACE_MS : 0))
            } else if (phase === 'hold' || (phase === 'delete' && count > 0)) {
                phase = 'delete'
                count -= 1
                show(count); blink(false)
                if (count === 0) { phase = 'empty'; blink(true); timer = window.setTimeout(step, HOLD_EMPTY_MS) }
                else timer = window.setTimeout(step, DELETE_MS)
            }
        }
        const io = new IntersectionObserver(([e]) => {
            window.clearTimeout(timer)
            if (e?.isIntersecting) { show(count); blink(true); timer = window.setTimeout(step, 600) }
        }, {threshold: 0.2})
        show(0); blink(true)
        io.observe(el)
        return () => { io.disconnect(); window.clearTimeout(timer) }
    }, [still])
    return (
        <ComponentsHero className={className}>
            <TextFieldsLayer ref={svg} className="absolute overflow-visible" style={{left: cu(LAYER.left), top: cu(LAYER.top), width: cu(LAYER.w), height: cu(LAYER.h), filter: SHADOW}} />
            {/* the caret, in the layer's own coordinates */}
            <svg viewBox={`0 0 ${LAYER.w} ${LAYER.h}`} className={cn('pointer-events-none absolute overflow-visible', still && 'hidden')} style={{left: cu(LAYER.left), top: cu(LAYER.top), width: cu(LAYER.w), height: cu(LAYER.h)}}>
                <g ref={caret} data-part="caret">
                    <polygon points={CARET} fill="var(--dd-surface-primary-elevation-3)" transform="translate(0 5)" />
                    <polygon points={CARET} fill="var(--dd-primary-contrast)" />
                </g>
            </svg>
            <style>{`
                [data-part="caret"][data-blink] { animation: dd-caret-blink 1s steps(2, jump-none) infinite; }
                @keyframes dd-caret-blink { from { opacity: 1; } to { opacity: 0; } }
            `}</style>
        </ComponentsHero>
    )
}
