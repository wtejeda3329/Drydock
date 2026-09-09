import {useEffect, useRef} from 'react'
import {cn} from '../../lib/cn'
import {Texture} from './Texture'
import {CARD_H, CARD_W, GLYPHS, INSET_X, ROW_ABOVE, ROW_BELOW, STACK_GAP} from './typographyGlyphs'
import {useReducedMotion} from './useReducedMotion'

/**
 * Typography hero — Figma 3280:2066, built the way the comp is built: seven columns, each a stack of ONE of Tej's
 * stretched glyphs repeated with a small gap, columns nearly touching. The word never sits on a baseline — it reads
 * because one instance per column is brighter (Tej's per-letter opacity) at its own staggered height; the instances
 * above and below carry the comp's row opacities (40% / 20% of the letter's). Every instance keeps its opacity for
 * good (Tej, 2026-09-09) — the opacities repeat down the stack in threes, and a spin always travels a multiple of
 * three, so the bright letter lands back in its place.
 *
 * A slot machine (Tej, 2026-09-09: no column shift): the stacks scroll at different speeds — each a different number
 * of letters — settle left to right into the stagger that reads DRYDOCK, hold, and spin again. One
 * requestAnimationFrame; reduced motion shows the line-up.
 */
const N = GLYPHS.length
const MID = 3 // the instance that sits at the letter's target when aligned
const INSTANCES = 15 // covers the card through the longest spin (MID + 9 letters + a margin)
const SPIN_MS = 2600
const STAGGER_MS = 240
const HOLD_MS = 1800
const REST_MS = 200
/** Whole letters each column scrolls per spin — multiples of three so opacities land back where they were. */
const TURNS = GLYPHS.map((_, i) => 3 * (1 + ((i * 5) % 3)))

const easeInOutQuart = (u: number) => (u < 0.5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2)
/** Opacity of instance j: the comp's middle row at MID, its top row one up, its bottom row one down, repeating. */
const instanceOpacity = (base: number, j: number) => {
    const k = (((j - MID) % 3) + 3) % 3
    return base * (k === 0 ? 1 : k === 2 ? ROW_ABOVE : ROW_BELOW)
}

export function TypographyHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    const cells = useRef<(HTMLElement | null)[][]>([])
    useEffect(() => {
        const el = root.current
        if (!el || still) return
        const scroll = GLYPHS.map(() => 0) // letters scrolled, per column; 0 = aligned
        let phase: 'spin' | 'hold' | 'rest' = 'rest'
        let phaseStart = performance.now()
        let s = 1
        let oy = 0
        const measure = () => {
            s = Math.min(el.clientWidth / CARD_W, el.clientHeight / CARD_H)
            oy = (el.clientHeight - CARD_H * s) / 2
            el.style.setProperty('--s', `${s}px`)
        }
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(el)
        const paint = () => {
            GLYPHS.forEach((g, i) => {
                const pitch = (g.h + STACK_GAP) * s
                const top = oy + g.y * s
                cells.current[i]?.forEach((c, j) => { if (c) c.style.transform = `translate3d(0, ${top + (j - MID - scroll[i]!) * pitch}px, 0)` })
            })
        }
        const tick = (now: number) => {
            const t = now - phaseStart
            if (phase === 'rest') {
                if (t >= REST_MS) { phase = 'spin'; phaseStart = now }
            } else if (phase === 'spin') {
                let done = true
                for (let i = 0; i < N; i++) {
                    const u = Math.min(1, t / (SPIN_MS + i * STAGGER_MS)) // settle left → right
                    if (u < 1) done = false
                    scroll[i] = TURNS[i]! * easeInOutQuart(u)
                }
                if (done) { scroll.fill(0); phase = 'hold'; phaseStart = now } // same picture: the stack repeats in threes
            } else if (t >= HOLD_MS) { phase = 'rest'; phaseStart = now }
            paint()
            frame = requestAnimationFrame(tick)
        }
        let frame = requestAnimationFrame(tick)
        return () => { cancelAnimationFrame(frame); ro.disconnect() }
    }, [still])

    // The markup lays out the aligned word from `--s` (measured; a sane default until then): the first paint and the
    // reduced-motion frame. The loop only moves the cells vertically.
    return (
        <div ref={root} aria-hidden className={cn('relative min-h-[420px] w-full overflow-hidden rounded-lg bg-surface-secondary-elevation-2 text-secondary-accent', className)} style={{['--s' as string]: `${Math.min(1, 560 / CARD_W)}px`}}>
            <div className="absolute inset-0 flex justify-center">
                <div className="relative h-full" style={{width: `calc(${CARD_W} * var(--s, 1px))`}}>
                    {GLYPHS.map((g, i) => (
                        <div key={i} className="absolute top-0 left-0" style={{width: `calc(${g.w} * var(--s, 1px))`, transform: `translate3d(calc(${INSET_X + g.x} * var(--s, 1px)), 0, 0)`}}>
                            {Array.from({length: INSTANCES}, (_, j) => (
                                <span
                                    key={j}
                                    ref={(node) => { (cells.current[i] ??= [])[j] = node }}
                                    className="absolute top-0 left-0 block will-change-transform"
                                    style={{
                                        width: `calc(${g.w} * var(--s, 1px))`,
                                        height: `calc(${g.h} * var(--s, 1px))`,
                                        opacity: instanceOpacity(g.opacity, j),
                                        transform: `translate3d(0, calc((${g.y} + ${j - MID} * ${g.h + STACK_GAP}) * var(--s, 1px)), 0)`,
                                    }}
                                >
                                    <svg viewBox={`0 0 ${g.w} ${g.h}`} className="block size-full" aria-hidden><path d={g.d} fill="currentColor" /></svg>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
            <Texture flip="x" zoom={1.2} focus="25% 40%" />
        </div>
    )
}
