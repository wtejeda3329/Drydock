import {useEffect, useRef} from 'react'
import {cn} from '../../lib/cn'
import {Texture} from './Texture'
import {useReducedMotion} from './useReducedMotion'

/**
 * Typography hero — Figma 3280:2066: "DRYDOCK" in the brand's display face, stacked rows in `secondary-accent` on a
 * `surface-secondary-elevation-2` card with the dust-and-scratches grain. Tej (2026-09-09): "the letters scroll in
 * columns at different speeds, then eventually line up as DRYDOCK, then each letter slides one column to the right
 * and the loop repeats infinitely."
 *
 * The loop, per cycle:
 *   spin  — each of the seven columns is a strip of the word's letters; every column spins a different number of
 *           turns (so different speeds) and settles left to right, landing exactly on its letter of DRYDOCK;
 *   hold  — the word reads for a beat (the rows above and below read the word rotated by one, so the whole card is
 *           the word in three phases);
 *   slide — the row shifts one column to the right, the K wrapping in from the left, then the columns are re-indexed
 *           so the next spin starts from the rotated word without a visible jump.
 * One requestAnimationFrame drives it; reduced motion shows the aligned word.
 */
const WORD = 'DRYDOCK'
const N = WORD.length
const STRIP = [...WORD, ...WORD, ...WORD] // three cycles so the rows above and below the middle always have letters
const SPIN_MS = 2400 // base spin length; each column adds a stagger so they settle left → right
const STAGGER_MS = 220
const HOLD_MS = 1400
const SLIDE_MS = 650
const REST_MS = 250

const easeInOutQuart = (u: number) => (u < 0.5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2)
const easeInOutCubic = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2)
const mod = (a: number, n: number) => ((a % n) + n) % n

export function TypographyHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    const row = useRef<HTMLDivElement>(null)
    const strips = useRef<(HTMLDivElement | null)[]>([])
    useEffect(() => {
        const el = root.current
        const rowEl = row.current
        if (!el || !rowEl || still) return
        // Column positions in letter cells: pos ≡ index into the word (mod N) of the letter at the middle row.
        // Start from the word rotated right by one, as if a slide has just happened.
        let pos = Array.from({length: N}, (_, i) => mod(i - 1, N))
        let from = [...pos]
        let to = [...pos]
        let phase: 'spin' | 'hold' | 'slide' | 'rest' = 'rest'
        let phaseStart = performance.now()
        let cellH = 0
        let colW = 0
        const measure = () => {
            cellH = el.clientHeight / 3
            colW = el.clientWidth / N // the card's width, not the row's (the row is one column wider for the wrap)
            el.style.setProperty('--cell-h', `${cellH}px`)
            el.style.setProperty('--col-w', `${colW}px`)
        }
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(el)
        const paint = () => {
            strips.current.forEach((s, i) => {
                if (!s) return
                // The strip's middle cycle sits at the middle row: cell (N + pos) lands one cell from the top.
                s.style.transform = `translate3d(0, ${cellH - (N + mod(pos[i]!, N)) * cellH}px, 0)`
            })
        }
        const startSpin = () => {
            from = pos.map((p) => mod(p, N))
            // Land on DRYDOCK: distance = whole turns (2–4, varying per column) plus the offset to the target letter.
            to = from.map((f, i) => f + (2 + ((i * 5) % 3)) * N + mod(i - f, N))
            phase = 'spin'
        }
        const tick = (now: number) => {
            const t = now - phaseStart
            if (phase === 'rest') {
                if (t >= REST_MS) { startSpin(); phaseStart = now }
            } else if (phase === 'spin') {
                let done = true
                for (let i = 0; i < N; i++) {
                    const dur = SPIN_MS + i * STAGGER_MS
                    const u = Math.min(1, t / dur)
                    if (u < 1) done = false
                    pos[i] = from[i]! + (to[i]! - from[i]!) * easeInOutQuart(u)
                }
                if (done) { pos = to.map((v) => mod(v, N)); phase = 'hold'; phaseStart = now }
            } else if (phase === 'hold') {
                if (t >= HOLD_MS) { phase = 'slide'; phaseStart = now }
            } else if (phase === 'slide') {
                const u = Math.min(1, t / SLIDE_MS)
                rowEl.style.transform = `translate3d(${colW * easeInOutCubic(u)}px, 0, 0)`
                if (u >= 1) {
                    // Re-index: column i now shows what column i-1 showed. Same picture, fresh coordinates.
                    pos = pos.map((_, i) => pos[mod(i - 1, N)]!)
                    rowEl.style.transform = 'translate3d(0, 0, 0)'
                    phase = 'rest'
                    phaseStart = now
                }
            }
            paint()
            frame = requestAnimationFrame(tick)
        }
        let frame = requestAnimationFrame(tick)
        return () => { cancelAnimationFrame(frame); ro.disconnect() }
    }, [still])

    // Reduced motion: the aligned word, rows above and below rotated like the live version's hold.
    const restingOffset = (i: number) => `translate3d(0, calc(var(--cell-h, 140px) - ${N + i} * var(--cell-h, 140px)), 0)`
    return (
        <div ref={root} aria-hidden className={cn('relative min-h-[420px] w-full overflow-hidden rounded-lg bg-surface-secondary-elevation-2 text-secondary-accent', className)}>
            {/* One extra column on the left is a copy of the last one: it is what wraps in during the slide. */}
            <div ref={row} className="absolute inset-y-0 left-0 right-0 flex will-change-transform" style={{marginLeft: 'calc(var(--col-w, 80px) * -1)'}}>
                {[N - 1, ...Array.from({length: N}, (_, i) => i)].map((i, k) => (
                    <div key={k} className="relative h-full shrink-0 overflow-hidden" style={{width: 'var(--col-w, 80px)'}}>
                        <div
                            ref={(node) => { if (k > 0) strips.current[i] = node; else strips.current[N] = node }}
                            className="absolute inset-x-0 top-0 flex flex-col will-change-transform"
                            style={still || k === 0 ? {transform: restingOffset(i)} : undefined}
                        >
                            {STRIP.map((ch, j) => (
                                <span
                                    key={j}
                                    className="flex items-center justify-center font-display font-bold leading-none"
                                    style={{height: 'var(--cell-h, 140px)', fontSize: 'calc(var(--cell-h, 140px) * 0.92)'}}
                                >
                                    {ch}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <Texture flip="x" zoom={1.2} focus="25% 40%" />
        </div>
    )
}
