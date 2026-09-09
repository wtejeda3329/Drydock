import {useEffect, useRef} from 'react'
import {cn} from '../../lib/cn'
import {Texture} from './Texture'
import {CARD_H, CARD_W, GLYPHS, INSET_X, ROW_ABOVE, ROW_BELOW, STACK_GAP} from './typographyGlyphs'
import {useReducedMotion} from './useReducedMotion'

/**
 * Typography hero — Figma 3280:2066, built the way the comp is built: seven columns, each a stack of ONE of Tej's
 * stretched glyphs repeated with a small gap, columns nearly touching. The word never sits on a baseline — it reads
 * because one instance per column is brighter (Tej's per-letter opacity) at its own staggered height, the instances
 * above and below faded (40% / 20% like the comp's rows).
 *
 * Tej's brief (2026-09-09): the columns scroll at different speeds, eventually settle so the bright letters read
 * DRYDOCK in that stylised stagger, then each letter slides one column to the right (the K wrapping in from the left),
 * and the loop repeats. Because a column is one letter, the slide rotates the word — it reads DRYDOCK again every
 * seventh cycle, with the rotations in between. One requestAnimationFrame; reduced motion shows the line-up.
 */
const N = GLYPHS.length
const INSTANCES = 7 // enough copies to cover the card while a column scrolls
const MID = 3 // the instance that sits at the letter's target when aligned
const SPIN_MS = 2600
const STAGGER_MS = 240
const HOLD_MS = 1500
const SLIDE_MS = 700
const REST_MS = 200
/** Column slots: the comp's x positions, plus where the wrap-around column waits (one pitch left of the first). */
const SLOT_X = GLYPHS.map((g) => g.x)
const PITCH = SLOT_X[1]! - SLOT_X[0]!

const easeInOutQuart = (u: number) => (u < 0.5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2)
const easeInOutCubic = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2)

export function TypographyHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    // DOM columns are per glyph (a column is one letter's stack); each glyph also has a wrap clone that only shows
    // while that glyph is in the last slot, so the slide can carry it in from the left. Index = glyph, N + glyph = clone.
    const cols = useRef<(HTMLDivElement | null)[]>([])
    const cells = useRef<(HTMLElement | null)[][]>([])
    useEffect(() => {
        const el = root.current
        if (!el || still) return
        // order[slot] = which glyph sits in that slot; the wrap column (index N) always mirrors the last slot.
        let order = Array.from({length: N}, (_, i) => i)
        const scroll = GLYPHS.map(() => 0) // per glyph, in instance pitches; 0 = aligned
        let from = [...scroll]
        let to = [...scroll]
        let phase: 'spin' | 'hold' | 'slide' | 'rest' = 'rest'
        let phaseStart = performance.now()
        let s = 1 // comp units → px
        let ox = 0
        let oy = 0
        const measure = () => {
            s = Math.min(el.clientWidth / CARD_W, el.clientHeight / CARD_H)
            ox = (el.clientWidth - CARD_W * s) / 2
            oy = (el.clientHeight - CARD_H * s) / 2
            el.style.setProperty('--s', `${s}px`)
        }
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(el)
        const fade = (d: number) => { // d: instances away from the letter's target (signed); linear to the row fades
            const a = Math.min(1, Math.abs(d))
            return d < 0 ? 1 + (ROW_ABOVE - 1) * a : 1 + (ROW_BELOW - 1) * a
        }
        const paint = (slideU: number) => {
            for (let gi = 0; gi < N; gi++) {
                const g = GLYPHS[gi]!
                const slot = order.indexOf(gi)
                const pitch = (g.h + STACK_GAP) * s
                const targetTop = oy + g.y * s
                const place = (k: number, from: number, to: number, show: boolean) => {
                    const col = cols.current[k]
                    if (!col) return
                    col.style.visibility = show ? 'visible' : 'hidden'
                    if (!show) return
                    col.style.transform = `translate3d(${ox + INSET_X * s + (from + (to - from) * slideU) * s}px, 0, 0)`
                    // The stack is one letter repeated, so only the fractional scroll matters: instances recycle and the
                    // column never empties while it spins; the brightest instance is whichever is nearest the target.
                    const frac = scroll[gi]! % 1
                    cells.current[k]?.forEach((c, j) => {
                        if (!c) return
                        const d = j - MID - frac // instances from the target
                        c.style.transform = `translate3d(0, ${targetTop + d * pitch}px, 0)`
                        c.style.opacity = String(g.opacity * fade(d))
                    })
                }
                // Slide: every slot moves one to the right; the last slot runs off the card while its clone comes in
                // from one pitch left of the first slot.
                const last = slot === N - 1
                place(gi, SLOT_X[slot]!, last ? SLOT_X[N - 1]! + PITCH : SLOT_X[slot + 1]!, true)
                place(N + gi, SLOT_X[0]! - PITCH, SLOT_X[0]!, last)
            }
        }
        const tick = (now: number) => {
            const t = now - phaseStart
            let slideU = 0
            if (phase === 'rest') {
                if (t >= REST_MS) {
                    from = scroll.map((v) => v % 1)
                    // Every column scrolls a different number of whole instances, so the speeds differ, and lands aligned.
                    to = from.map((f, i) => f + 3 + ((i * 5) % 4))
                    phase = 'spin'; phaseStart = now
                }
            } else if (phase === 'spin') {
                let done = true
                for (let i = 0; i < N; i++) {
                    const dur = SPIN_MS + order.indexOf(i) * STAGGER_MS // settle left → right by slot
                    const u = Math.min(1, t / dur)
                    if (u < 1) done = false
                    scroll[i] = from[i]! + (to[i]! - from[i]!) * easeInOutQuart(u)
                }
                if (done) { for (let i = 0; i < N; i++) scroll[i] = 0; phase = 'hold'; phaseStart = now }
            } else if (phase === 'hold') {
                if (t >= HOLD_MS) { phase = 'slide'; phaseStart = now }
            } else if (phase === 'slide') {
                slideU = easeInOutCubic(Math.min(1, t / SLIDE_MS))
                if (t >= SLIDE_MS) {
                    order = [order[N - 1]!, ...order.slice(0, N - 1)] // every letter one slot to the right
                    slideU = 0
                    phase = 'rest'; phaseStart = now
                }
            }
            paint(slideU)
            frame = requestAnimationFrame(tick)
        }
        let frame = requestAnimationFrame(tick)
        return () => { cancelAnimationFrame(frame); ro.disconnect() }
    }, [still])

    // The markup lays out the aligned word from `--s` (set by measure(); 1px until then) — that is the reduced-motion
    // frame and the first paint; the loop then drives transforms and opacity.
    return (
        <div ref={root} aria-hidden className={cn('relative min-h-[420px] w-full overflow-hidden rounded-lg bg-surface-secondary-elevation-2 text-secondary-accent', className)} style={{['--s' as string]: `${Math.min(1, 560 / CARD_W)}px`}}>
            <div className="absolute inset-0">
                {[...GLYPHS.map((_, i) => i), ...GLYPHS.map((_, i) => i)].map((gi, k) => {
                    const g = GLYPHS[gi]!
                    const clone = k >= N
                    return (
                        <div key={k} ref={(node) => { cols.current[k] = node }} className="absolute top-0 left-0 will-change-transform" style={{width: `calc(${g.w} * var(--s, 1px))`, visibility: clone ? 'hidden' : undefined, transform: `translate3d(calc((${INSET_X} + ${SLOT_X[gi]!}) * var(--s, 1px)), 0, 0)`}}>
                            {Array.from({length: INSTANCES}, (_, j) => (
                                <span
                                    key={j}
                                    ref={(node) => { (cells.current[k] ??= [])[j] = node }}
                                    className="absolute top-0 left-0 block will-change-transform"
                                    style={{
                                        width: `calc(${g.w} * var(--s, 1px))`,
                                        height: `calc(${g.h} * var(--s, 1px))`,
                                        opacity: g.opacity * (j === MID ? 1 : j < MID ? ROW_ABOVE : ROW_BELOW),
                                        transform: `translate3d(0, calc((${g.y} + ${(j - MID)} * ${g.h + STACK_GAP}) * var(--s, 1px)), 0)`,
                                    }}
                                >
                                    <svg viewBox={`0 0 ${g.w} ${g.h}`} className="block size-full" aria-hidden><path d={g.d} fill="currentColor" /></svg>
                                </span>
                            ))}
                        </div>
                    )
                })}
            </div>
            <Texture flip="x" zoom={1.2} focus="25% 40%" />
        </div>
    )
}
